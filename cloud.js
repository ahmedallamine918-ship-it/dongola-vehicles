/*
 * Zero-dependency Supabase Cloud REST + Auth + Storage + Offline Sync Client
 * Designed for low-bandwidth Sudanese mobile networks and 100k+ vehicles.
 */
(function (global) {
  const PHOTO_BUCKET = 'vehicle-photos';
  const PAGE_SIZE = 500;
  const signedUrlCache = new Map();

  function cleanUrl(url) {
    return String(url || '').trim().replace(/\/+$/, '');
  }

  function dataUrlToBlob(dataUrl) {
    const parts = dataUrl.split(',');
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const bstr = atob(parts[1]);
    let n = bstr.length;
    const u8 = new Uint8Array(n);
    while (n--) u8[n] = bstr.charCodeAt(n);
    return new Blob([u8], { type: mime });
  }

  function toCloudVehicle(v) {
    return {
      id: v.id,
      state_code: v.stateCode || 'ش',
      plate_number: v.plateNumber || '',
      plate_category: v.plateCategory || 'ملاكي',
      make_model: v.makeModel || '',
      year: v.year || '',
      color: v.color || '',
      fuel: v.fuel || 'بنزين',
      chassis: v.chassis || '',
      engine: v.engine || '',
      owner_name: v.ownerName || '',
      phone: v.phone || '',
      national_id: v.nationalId || '',
      address: v.address || '',
      occupation: v.occupation || '',
      license_expiry: v.licenseExpiry || null,
      status: v.status || 'clear',
      notes: v.notes || '',
      photo_url: v.photoUrl || '',
      deleted_at: v.deletedAt || null,
      created_at: v.createdAt || new Date().toISOString()
    };
  }

  function fromCloudVehicle(r) {
    return {
      id: r.id,
      stateCode: r.state_code || 'ش',
      plateNumber: r.plate_number || '',
      plateCategory: r.plate_category || 'ملاكي',
      makeModel: r.make_model || '',
      year: r.year || '',
      color: r.color || '',
      fuel: r.fuel || 'بنزين',
      chassis: r.chassis || '',
      engine: r.engine || '',
      ownerName: r.owner_name || '',
      phone: r.phone || '',
      nationalId: r.national_id || '',
      address: r.address || '',
      occupation: r.occupation || '',
      licenseExpiry: r.license_expiry || '',
      status: r.status || 'clear',
      notes: r.notes || '',
      photo: '',
      photoUrl: r.photo_url || '',
      deletedAt: r.deleted_at || null,
      createdAt: r.created_at || new Date().toISOString(),
      updatedAt: r.updated_at || r.created_at || new Date().toISOString()
    };
  }

  function toCloudPassage(l) {
    return {
      id: l.id,
      vehicle_id: l.vehicleId,
      checkpoint: l.checkpoint,
      direction: l.direction || 'دخول',
      driver: l.driver || '',
      passengers: Number(l.passengers) || 1,
      cargo: l.cargo || '',
      note: l.note || '',
      timestamp: l.timestamp || new Date().toISOString()
    };
  }

  function fromCloudPassage(r) {
    return {
      id: r.id,
      vehicleId: r.vehicle_id,
      checkpoint: r.checkpoint,
      direction: r.direction || 'دخول',
      driver: r.driver || '',
      passengers: r.passengers || 1,
      cargo: r.cargo || '',
      note: r.note || '',
      timestamp: r.timestamp || new Date().toISOString(),
      updatedAt: r.updated_at || r.timestamp || new Date().toISOString()
    };
  }

  const Cloud = {
    config: { url: '', anonKey: '' },
    session: null,
    syncing: false,
    lastSync: null,

    async init() {
      this.config = (await DongolaDB.getMeta('cloudConfig', null)) || { url: '', anonKey: '' };
      this.session = await DongolaDB.getMeta('authSession', null);
      this.lastSync = await DongolaDB.getMeta('lastSync', null);
      return this;
    },

    isConfigured() {
      return Boolean(this.config && cleanUrl(this.config.url) && String(this.config.anonKey || '').trim());
    },

    isAuthenticated() {
      return Boolean(this.isConfigured() && this.session && this.session.access_token);
    },

    async saveConfig(url, anonKey) {
      this.config = { url: cleanUrl(url), anonKey: String(anonKey || '').trim() };
      await DongolaDB.setMeta('cloudConfig', this.config);
      if (!this.isConfigured()) {
        await this.signOut();
      }
    },

    headers(extra = {}) {
      const h = {
        apikey: this.config.anonKey,
        'Content-Type': 'application/json',
        ...extra
      };
      if (this.session && this.session.access_token) {
        h.Authorization = `Bearer ${this.session.access_token}`;
      }
      return h;
    },

    async ensureFreshToken() {
      if (!this.session || !this.session.refresh_token) return false;
      const expAt = this.session.expires_at ? this.session.expires_at * 1000 : 0;
      if (expAt && Date.now() < expAt - 60000) return true;
      try {
        const res = await fetch(`${cleanUrl(this.config.url)}/auth/v1/token?grant_type=refresh_token`, {
          method: 'POST',
          headers: { apikey: this.config.anonKey, 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: this.session.refresh_token })
        });
        if (!res.ok) return false;
        const data = await res.json();
        this.session = {
          access_token: data.access_token,
          refresh_token: data.refresh_token,
          expires_at: Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
          user: data.user || this.session.user
        };
        await DongolaDB.setMeta('authSession', this.session);
        return true;
      } catch (e) {
        return false;
      }
    },

    async signIn(email, password) {
      if (!this.isConfigured()) throw new Error('أدخل رابط المشروع والمفتاح العام أولاً');
      const res = await fetch(`${cleanUrl(this.config.url)}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: { apikey: this.config.anonKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data.error_description || data.msg || data.message || 'بيانات الدخول غير صحيحة';
        throw new Error(msg);
      }
      this.session = {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
        user: data.user || { email: email.trim() }
      };
      await DongolaDB.setMeta('authSession', this.session);
      return this.session;
    },

    async signOut() {
      if (this.isAuthenticated() && navigator.onLine) {
        try {
          await fetch(`${cleanUrl(this.config.url)}/auth/v1/logout`, {
            method: 'POST',
            headers: this.headers()
          });
        } catch (e) {}
      }
      this.session = null;
      await DongolaDB.setMeta('authSession', null);
    },

    async request(path, options = {}, retried = false) {
      if (!this.isConfigured()) throw new Error('السحابة غير مهيأة');
      await this.ensureFreshToken();
      const res = await fetch(`${cleanUrl(this.config.url)}${path}`, {
        ...options,
        headers: this.headers(options.headers || {})
      });
      if (res.status === 401 && !retried && this.session && this.session.refresh_token) {
        this.session.expires_at = 0;
        const ok = await this.ensureFreshToken();
        if (ok) return this.request(path, options, true);
      }
      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        throw new Error(`HTTP ${res.status}: ${errBody.slice(0, 180)}`);
      }
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) return res.json();
      return null;
    },

    async uploadPhoto(vehicleId, dataUrl) {
      if (!dataUrl || !dataUrl.startsWith('data:image/')) return '';
      if (!this.isAuthenticated() || !navigator.onLine) return '';
      await this.ensureFreshToken();
      const path = `${vehicleId}-${Date.now()}.jpg`;
      const blob = dataUrlToBlob(dataUrl);
      const res = await fetch(`${cleanUrl(this.config.url)}/storage/v1/object/${PHOTO_BUCKET}/${path}`, {
        method: 'POST',
        headers: {
          apikey: this.config.anonKey,
          Authorization: `Bearer ${this.session.access_token}`,
          'Content-Type': 'image/jpeg',
          'x-upsert': 'true'
        },
        body: blob
      });
      if (!res.ok) return '';
      return path;
    },

    async getSignedPhotoUrl(path) {
      if (!path) return '';
      if (/^https?:\/\//i.test(path)) return path;
      const cached = signedUrlCache.get(path);
      if (cached && cached.exp > Date.now()) return cached.url;
      if (!this.isAuthenticated() || !navigator.onLine) return '';
      try {
        const data = await this.request(`/storage/v1/object/sign/${PHOTO_BUCKET}/${encodeURIComponent(path)}`, {
          method: 'POST',
          body: JSON.stringify({ expiresIn: 3600 })
        });
        if (data && data.signedURL) {
          const full = `${cleanUrl(this.config.url)}/storage/v1${data.signedURL}`;
          signedUrlCache.set(path, { url: full, exp: Date.now() + 3000 * 1000 });
          return full;
        }
      } catch (e) {}
      return '';
    },

    async testConnection() {
      if (!this.isConfigured()) return { ok: false, message: 'أدخل الرابط والمفتاح العام' };
      try {
        const res = await fetch(`${cleanUrl(this.config.url)}/rest/v1/`, {
          headers: { apikey: this.config.anonKey }
        });
        if (!res.ok && res.status !== 401) return { ok: false, message: `تعذر الاتصال (HTTP ${res.status})` };
        if (this.isAuthenticated()) {
          await this.request('/rest/v1/checkpoints?select=id&limit=1');
          return { ok: true, message: 'متصل بنجاح بالسحابة وقاعدة البيانات جاهزة' };
        }
        return { ok: true, message: 'الرابط صالح — سجّل الدخول بحساب المناوب لبدء المزامنة' };
      } catch (e) {
        return { ok: false, message: 'فشل الوصول للخادم — تحقق من الإنترنت والرابط' };
      }
    },

    async pushQueue() {
      if (!this.isAuthenticated() || !navigator.onLine) return { pushed: 0 };
      const queue = await DongolaDB.getQueue();
      let pushed = 0;
      for (const item of queue) {
        try {
          if (item.table === 'vehicles') {
            let payload = { ...item.payload };
            // Upload inline base64 photo to Supabase Storage if present
            if (payload._localPhoto && payload._localPhoto.startsWith('data:image/')) {
              const uploadedPath = await this.uploadPhoto(payload.id, payload._localPhoto);
              if (uploadedPath) payload.photo_url = uploadedPath;
            }
            delete payload._localPhoto;
            await this.request('/rest/v1/vehicles?on_conflict=id', {
              method: 'POST',
              headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
              body: JSON.stringify(payload)
            });
          } else if (item.table === 'passages') {
            await this.request('/rest/v1/passages?on_conflict=id', {
              method: 'POST',
              headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
              body: JSON.stringify(item.payload)
            });
          } else if (item.table === 'checkpoints') {
            if (item.op === 'upsert') {
              await this.request('/rest/v1/checkpoints?on_conflict=name', {
                method: 'POST',
                headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
                body: JSON.stringify({ name: item.payload.name })
              });
            } else if (item.op === 'delete') {
              await this.request(`/rest/v1/checkpoints?name=eq.${encodeURIComponent(item.payload.name)}`, {
                method: 'DELETE'
              });
            }
          }
          await DongolaDB.removeQueueItem(item.qid);
          pushed++;
        } catch (err) {
          // Stop on network outage; skip bad constraint only if clearly non-retryable? Keep in queue for safety.
          if (!navigator.onLine || String(err.message).includes('Failed to fetch')) break;
          // Log and stop to avoid losing order (e.g., vehicle must exist before passage)
          throw err;
        }
      }
      return { pushed };
    },

    async pullAllPages(table, sinceIso, mapFn) {
      const results = [];
      let offset = 0;
      const sinceFilter = sinceIso ? `&updated_at=gt.${encodeURIComponent(sinceIso)}` : '';
      while (true) {
        const rows = await this.request(
          `/rest/v1/${table}?select=*${sinceFilter}&order=updated_at.asc&limit=${PAGE_SIZE}&offset=${offset}`
        );
        if (!Array.isArray(rows) || rows.length === 0) break;
        for (const r of rows) results.push(mapFn(r));
        if (rows.length < PAGE_SIZE) break;
        offset += PAGE_SIZE;
      }
      return results;
    },

    async syncNow() {
      if (!this.isAuthenticated()) throw new Error('سجّل الدخول بحساب المناوب أولاً');
      if (!navigator.onLine) throw new Error('لا يوجد اتصال بالإنترنت حالياً');
      if (this.syncing) return { skipped: true };

      this.syncing = true;
      try {
        const { pushed } = await this.pushQueue();
        const prevSync = this.lastSync;

        // Fetch checkpoints
        const cpRows = await this.request('/rest/v1/checkpoints?select=name&order=created_at.asc');
        const cloudCheckpoints = Array.isArray(cpRows) ? cpRows.map((c) => c.name).filter(Boolean) : [];

        // Incremental pull for vehicles & passages
        const cloudVehicles = await this.pullAllPages('vehicles', prevSync, fromCloudVehicle);
        const cloudPassages = await this.pullAllPages('passages', prevSync, fromCloudPassage);

        if (cloudVehicles.length) {
          const toPut = [];
          const toDel = [];
          for (const v of cloudVehicles) {
            if (v.deletedAt) toDel.push(v.id);
            else toPut.push(v);
          }
          if (toPut.length) await DongolaDB.putMany('vehicles', toPut);
          for (const id of toDel) await DongolaDB.del('vehicles', id);
        }

        if (cloudPassages.length) {
          await DongolaDB.putMany('passages', cloudPassages);
        }

        const nowIso = new Date().toISOString();
        this.lastSync = nowIso;
        await DongolaDB.setMeta('lastSync', nowIso);

        return {
          pushed,
          pulledVehicles: cloudVehicles.length,
          pulledPassages: cloudPassages.length,
          cloudCheckpoints
        };
      } finally {
        this.syncing = false;
      }
    },

    // Fast server-side indexed search (works even with 100,000+ cloud vehicles)
    async searchVehiclesServer(normQuery, filter, limit = 40, offset = 0) {
      if (!this.isAuthenticated() || !navigator.onLine) return null;
      const parts = ['deleted_at=is.null'];
      if (filter === 'flagged') parts.push('status=eq.flagged');
      if (filter === 'review') parts.push('status=eq.review');
      if (filter === 'clear') parts.push('status=eq.clear');
      if (filter === 'expired') {
        const today = new Date().toISOString().slice(0, 10);
        parts.push(`license_expiry=lt.${today}`);
      }
      if (normQuery) {
        const escaped = normQuery.replace(/[,()*]/g, '');
        parts.push(`search_text=ilike.*${encodeURIComponent(escaped)}*`);
      }
      const rows = await this.request(
        `/rest/v1/vehicles?select=*&${parts.join('&')}&order=updated_at.desc&limit=${limit}&offset=${offset}`
      );
      if (!Array.isArray(rows)) return [];
      const mapped = rows.map(fromCloudVehicle);
      if (mapped.length) await DongolaDB.putMany('vehicles', mapped);
      return mapped;
    },

    async countCloud(table) {
      if (!this.isAuthenticated() || !navigator.onLine) return null;
      await this.ensureFreshToken();
      const extra = table === 'vehicles' ? '?deleted_at=is.null&select=id' : '?select=id';
      const res = await fetch(`${cleanUrl(this.config.url)}/rest/v1/${table}${extra}`, {
        method: 'HEAD',
        headers: this.headers({ Prefer: 'count=exact' })
      });
      const range = res.headers.get('content-range') || '';
      const m = range.match(/\/(\d+)/);
      return m ? Number(m[1]) : null;
    },

    // Upload all currently stored local vehicles/passages into cloud queue (one-time migration)
    async queueFullUpload(vehicles, passages, checkpoints) {
      for (const cp of checkpoints) {
        await DongolaDB.enqueue({ table: 'checkpoints', op: 'upsert', payload: { name: cp } });
      }
      for (const v of vehicles) {
        const payload = toCloudVehicle(v);
        if (v.photo && v.photo.startsWith('data:image/')) payload._localPhoto = v.photo;
        await DongolaDB.enqueue({ table: 'vehicles', op: 'upsert', payload });
      }
      for (const l of passages) {
        await DongolaDB.enqueue({ table: 'passages', op: 'upsert', payload: toCloudPassage(l) });
      }
    },

    toCloudVehicle,
    toCloudPassage
  };

  global.DongolaCloud = Cloud;
})(window);
