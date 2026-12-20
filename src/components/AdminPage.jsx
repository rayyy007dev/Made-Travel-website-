import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError, getJson } from '../services/api.js';
import {
  changeAdminPassword,
  createPackage,
  deletePackage,
  fetchAdminBookings,
  fetchAdminPackages,
  getAdminSession,
  getStoredAdminToken,
  loginAdmin,
  logoutAdmin,
  setStoredAdminToken,
  togglePackageActive,
  updateBookingStatus,
  updatePackage,
} from '../services/adminApi.js';
import AdminPackageModal from './AdminPackageModal.jsx';
import './AdminPage.css';

const BOOKING_STATUS_OPTIONS = ['pending', 'contacted', 'confirmed', 'cancelled'];

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

function formatPrice(value) {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0
    ? currency.format(amount)
    : 'Ask for price';
}

function formatDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function PackageThumb({ src, alt }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="admin-thumb admin-thumb--fallback" aria-hidden="true">
        HM
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className="admin-thumb"
      onError={() => setFailed(true)}
    />
  );
}

function AdminPage() {
  const [token, setToken] = useState(() => getStoredAdminToken());
  const [checkingSession, setCheckingSession] = useState(Boolean(getStoredAdminToken()));
  const [adminUser, setAdminUser] = useState(null);

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('packages');
  const [packages, setPackages] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [notice, setNotice] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [editorState, setEditorState] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [busyPackageId, setBusyPackageId] = useState(null);
  const [busyBookingId, setBusyBookingId] = useState(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);

  const handleUnauthorized = useCallback(() => {
    setStoredAdminToken('');
    setToken('');
    setAdminUser(null);
    setPackages([]);
    setBookings([]);
    setEditorState(null);
    setLoginError('Your session has ended. Please sign in again.');
  }, []);

  const loadDashboardData = useCallback(
    async (activeToken) => {
      setDataLoading(true);
      try {
        const [pkgResult, bookingResult, destResult] = await Promise.all([
          fetchAdminPackages(activeToken),
          fetchAdminBookings(activeToken),
          getJson('destinations.php').catch(() => ({ destinations: [] })),
        ]);
        setPackages(Array.isArray(pkgResult.packages) ? pkgResult.packages : []);
        setBookings(
          Array.isArray(bookingResult.bookings) ? bookingResult.bookings : []
        );
        setDestinations(
          Array.isArray(destResult.destinations) ? destResult.destinations : []
        );
      } catch (requestError) {
        if (requestError instanceof ApiError && requestError.status === 401) {
          handleUnauthorized();
          return;
        }
        setNotice({
          type: 'error',
          text:
            requestError instanceof Error
              ? requestError.message
              : 'Unable to load dashboard data.',
        });
      } finally {
        setDataLoading(false);
      }
    },
    [handleUnauthorized]
  );

  useEffect(() => {
    document.title = 'Admin Dashboard — Hyderabad Made';
    return () => {
      document.title = 'Hyderabad Made — Travel & Explore';
    };
  }, []);

  useEffect(() => {
    if (!token) {
      return;
    }

    if (adminUser) {
      return;
    }

    let isCurrent = true;

    getAdminSession(token)
      .then((result) => {
        if (!isCurrent) return;
        setAdminUser(result.admin || { username: 'admin' });
        setCheckingSession(false);
        loadDashboardData(token);
      })
      .catch((requestError) => {
        if (!isCurrent) return;
        if (requestError instanceof ApiError && requestError.status === 401) {
          setStoredAdminToken('');
          setToken('');
        } else {
          setLoginError(
            requestError instanceof Error
              ? requestError.message
              : 'Unable to reach the server.'
          );
        }
        setAdminUser(null);
        setCheckingSession(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [token, adminUser, loadDashboardData]);

  const filteredPackages = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return packages;
    return packages.filter((item) =>
      [item.title, item.destination, item.country, item.package_type, item.days]
        .join(' ')
        .toLowerCase()
        .includes(query)
    );
  }, [packages, searchQuery]);

  const stats = useMemo(() => {
    const activeCount = packages.filter((item) => item.is_active).length;
    const pendingBookings = bookings.filter(
      (item) => item.status === 'pending'
    ).length;
    return {
      totalPackages: packages.length,
      activePackages: activeCount,
      hiddenPackages: packages.length - activeCount,
      pendingBookings,
    };
  }, [packages, bookings]);

  async function handleLogin(event) {
    event.preventDefault();
    setLoginLoading(true);
    setLoginError('');
    setNotice(null);

    try {
      const result = await loginAdmin(password);
      setStoredAdminToken(result.token);
      setPassword('');
      setToken(result.token);
      setAdminUser(result.admin || { username: 'admin' });
      setCheckingSession(false);
      loadDashboardData(result.token);
    } catch (requestError) {
      setLoginError(
        requestError instanceof Error
          ? requestError.message
          : 'Sign-in failed. Please try again.'
      );
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleLogout() {
    const currentToken = token;
    setStoredAdminToken('');
    setToken('');
    setAdminUser(null);
    setPackages([]);
    setBookings([]);
    setEditorState(null);
    setNotice(null);
    setLoginError('');

    if (currentToken) {
      try {
        await logoutAdmin(currentToken);
      } catch {
        // Local session is already cleared.
      }
    }
  }

  async function handleSavePackage(payload) {
    try {
      if (editorState?.pkg) {
        const result = await updatePackage(token, editorState.pkg.id, payload);
        setNotice({
          type: 'success',
          text: result.message || 'Package updated.',
        });
      } else {
        const result = await createPackage(token, payload);
        setNotice({
          type: 'success',
          text: result.message || 'Package added.',
        });
      }
      setEditorState(null);
      await loadDashboardData(token);
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) {
        handleUnauthorized();
        return;
      }
      throw requestError;
    }
  }

  async function handleToggleVisibility(pkg) {
    setBusyPackageId(pkg.id);
    setNotice(null);

    try {
      const result = await togglePackageActive(token, pkg.id, !pkg.is_active);
      setPackages((current) =>
        current.map((item) => (item.id === pkg.id ? result.package : item))
      );
      setNotice({
        type: 'success',
        text: result.message || 'Package visibility updated.',
      });
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) {
        handleUnauthorized();
        return;
      }
      setNotice({
        type: 'error',
        text:
          requestError instanceof Error
            ? requestError.message
            : 'Unable to update visibility.',
      });
    } finally {
      setBusyPackageId(null);
    }
  }

  async function handleDeletePackage(id) {
    setBusyPackageId(id);
    setNotice(null);

    try {
      const result = await deletePackage(token, id);
      setPackages((current) => current.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      setNotice({
        type: 'success',
        text: result.message || 'Package deleted.',
      });
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) {
        handleUnauthorized();
        return;
      }
      setNotice({
        type: 'error',
        text:
          requestError instanceof Error
            ? requestError.message
            : 'Unable to delete package.',
      });
    } finally {
      setBusyPackageId(null);
    }
  }

  async function handleBookingStatusChange(bookingId, status) {
    setBusyBookingId(bookingId);
    setNotice(null);

    try {
      const result = await updateBookingStatus(token, bookingId, status);
      setBookings((current) =>
        current.map((item) =>
          item.id === bookingId
            ? { ...item, status: result.booking?.status || status }
            : item
        )
      );
      setNotice({
        type: 'success',
        text: result.message || 'Booking status updated.',
      });
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) {
        handleUnauthorized();
        return;
      }
      setNotice({
        type: 'error',
        text:
          requestError instanceof Error
            ? requestError.message
            : 'Unable to update booking status.',
      });
    } finally {
      setBusyBookingId(null);
    }
  }

  async function handleChangePassword(event) {
    event.preventDefault();
    setNotice(null);

    if (newPassword.length < 8) {
      setNotice({
        type: 'error',
        text: 'New password must be at least 8 characters long.',
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setNotice({
        type: 'error',
        text: 'New password and confirmation do not match.',
      });
      return;
    }

    setPasswordSaving(true);

    try {
      const result = await changeAdminPassword(token, {
        currentPassword,
        newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setNotice({
        type: 'success',
        text: result.message || 'Password updated successfully.',
      });
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) {
        handleUnauthorized();
        return;
      }
      setNotice({
        type: 'error',
        text:
          requestError instanceof Error
            ? requestError.message
            : 'Could not update password.',
      });
    } finally {
      setPasswordSaving(false);
    }
  }

  if (token && !adminUser && checkingSession) {
    return (
      <div className="admin-shell admin-shell--center">
        <p className="admin-loading" role="status">
          Checking admin session...
        </p>
      </div>
    );
  }

  if (!adminUser) {
    return (
      <div className="admin-shell admin-shell--center">
        <section className="admin-login-card" aria-labelledby="admin-login-title">
          <Link to="/" className="admin-brand">
            HYDERABAD<span> MADE.</span>
            <small>ADMIN PORTAL</small>
          </Link>

          <h1 id="admin-login-title">Sign in to manage packages</h1>
          <p className="admin-login-copy">
            Only authorized Hyderabad Made admins can add, edit, or remove travel
            packages.
          </p>

          <form className="admin-login-form" onSubmit={handleLogin}>
            <div className="admin-field">
              <label htmlFor="admin-password">Admin Password</label>
              <div className="admin-password-input">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setLoginError('');
                  }}
                  required
                  autoFocus
                />
                <button
                  type="button"
                  className="admin-toggle-pw"
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {loginError && (
              <p className="admin-banner is-error" role="alert">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="admin-btn admin-btn--primary admin-btn--wide"
              disabled={loginLoading}
            >
              {loginLoading ? 'Signing in...' : 'Sign in ↗'}
            </button>
          </form>

          <Link to="/" className="admin-back-link">
            ← Back to website
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-topbar-inner">
          <Link to="/" className="admin-brand admin-brand--light">
            HYDERABAD<span> MADE.</span>
            <small>ADMIN DASHBOARD</small>
          </Link>

          <div className="admin-topbar-actions">
            <span className="admin-user-pill">Signed in as {adminUser.username}</span>
            <Link to="/" className="admin-btn admin-btn--outline">
              View Site ↗
            </Link>
            <button
              type="button"
              className="admin-btn admin-btn--ghost-light"
              onClick={handleLogout}
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="admin-main">
        <section className="admin-stats" aria-label="Dashboard summary">
          <div className="admin-stat-card">
            <span>TOTAL PACKAGES</span>
            <strong>{stats.totalPackages}</strong>
          </div>
          <div className="admin-stat-card">
            <span>LIVE ON WEBSITE</span>
            <strong>{stats.activePackages}</strong>
          </div>
          <div className="admin-stat-card">
            <span>HIDDEN DRAFTS</span>
            <strong>{stats.hiddenPackages}</strong>
          </div>
          <div className="admin-stat-card">
            <span>PENDING ENQUIRIES</span>
            <strong>{stats.pendingBookings}</strong>
          </div>
        </section>

        <nav className="admin-tabs" aria-label="Dashboard sections">
          <button
            type="button"
            className={activeTab === 'packages' ? 'is-active' : ''}
            onClick={() => {
              setActiveTab('packages');
              setConfirmDeleteId(null);
              setNotice(null);
            }}
          >
            Packages ({packages.length})
          </button>
          <button
            type="button"
            className={activeTab === 'enquiries' ? 'is-active' : ''}
            onClick={() => {
              setActiveTab('enquiries');
              setConfirmDeleteId(null);
              setNotice(null);
            }}
          >
            Enquiries ({bookings.length})
          </button>
          <button
            type="button"
            className={activeTab === 'security' ? 'is-active' : ''}
            onClick={() => {
              setActiveTab('security');
              setConfirmDeleteId(null);
              setNotice(null);
            }}
          >
            Security
          </button>
        </nav>

        {notice && (
          <div
            className={`admin-banner ${
              notice.type === 'error' ? 'is-error' : 'is-success'
            }`}
            role={notice.type === 'error' ? 'alert' : 'status'}
          >
            <span>{notice.text}</span>
            <button
              type="button"
              aria-label="Dismiss message"
              onClick={() => setNotice(null)}
            >
              &times;
            </button>
          </div>
        )}

        {activeTab === 'packages' && (
          <section className="admin-panel" aria-labelledby="admin-packages-heading">
            <div className="admin-panel-toolbar">
              <div>
                <h1 id="admin-packages-heading">Travel Packages</h1>
                <p>
                  Add new packages, adjust pricing and duration, or control what
                  appears on the public site.
                </p>
              </div>
              <div className="admin-toolbar-controls">
                <input
                  type="search"
                  className="admin-search"
                  placeholder="Search packages..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  aria-label="Search packages"
                />
                <button
                  type="button"
                  className="admin-btn admin-btn--primary"
                  onClick={() => setEditorState({ pkg: null })}
                >
                  + Add Package
                </button>
              </div>
            </div>

            {dataLoading && packages.length === 0 ? (
              <p className="admin-empty" role="status">
                Loading packages...
              </p>
            ) : filteredPackages.length === 0 ? (
              <div className="admin-empty">
                <p>
                  {searchQuery
                    ? 'No packages match your search.'
                    : 'No travel packages yet. Add your first package to display it on the website.'}
                </p>
                {!searchQuery && (
                  <button
                    type="button"
                    className="admin-btn admin-btn--primary"
                    onClick={() => setEditorState({ pkg: null })}
                  >
                    + Add Package
                  </button>
                )}
              </div>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Package</th>
                      <th>Category</th>
                      <th>Duration</th>
                      <th>Price</th>
                      <th>Status</th>
                      <th className="admin-col-actions">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPackages.map((item) => {
                      const isBusy = busyPackageId === item.id;
                      const isConfirming = confirmDeleteId === item.id;

                      return (
                        <tr key={item.id}>
                          <td>
                            <div className="admin-package-cell">
                              <PackageThumb
                                key={item.image_url || 'fallback'}
                                src={item.image_url}
                                alt={item.title}
                              />
                              <div>
                                <strong>{item.title}</strong>
                                <span>
                                  {[item.destination, item.country]
                                    .filter(Boolean)
                                    .join(', ') || 'Destination not set'}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="admin-chip">
                              {item.package_type || 'International'}
                            </span>
                          </td>
                          <td>{item.days || '—'}</td>
                          <td>
                            <div className="admin-price-cell">
                              <strong>{formatPrice(item.price)}</strong>
                              {item.old_price &&
                                item.price &&
                                Number(item.old_price) > Number(item.price) && (
                                  <del>{formatPrice(item.old_price)}</del>
                                )}
                            </div>
                          </td>
                          <td>
                            <span
                              className={`admin-status ${
                                item.is_active ? 'is-live' : 'is-hidden'
                              }`}
                            >
                              {item.is_active ? 'Live' : 'Hidden'}
                            </span>
                          </td>
                          <td className="admin-col-actions">
                            {isConfirming ? (
                              <div className="admin-row-actions">
                                <button
                                  type="button"
                                  className="admin-btn admin-btn--danger"
                                  disabled={isBusy}
                                  onClick={() => handleDeletePackage(item.id)}
                                >
                                  {isBusy ? 'Deleting...' : 'Confirm'}
                                </button>
                                <button
                                  type="button"
                                  className="admin-btn admin-btn--ghost"
                                  disabled={isBusy}
                                  onClick={() => setConfirmDeleteId(null)}
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <div className="admin-row-actions">
                                <button
                                  type="button"
                                  className="admin-btn admin-btn--ghost"
                                  disabled={isBusy}
                                  onClick={() => {
                                    setConfirmDeleteId(null);
                                    setEditorState({ pkg: item });
                                  }}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="admin-btn admin-btn--ghost"
                                  disabled={isBusy}
                                  onClick={() => handleToggleVisibility(item)}
                                >
                                  {item.is_active ? 'Hide' : 'Publish'}
                                </button>
                                <button
                                  type="button"
                                  className="admin-btn admin-btn--danger-outline"
                                  disabled={isBusy}
                                  onClick={() => setConfirmDeleteId(item.id)}
                                >
                                  Delete
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {activeTab === 'enquiries' && (
          <section className="admin-panel" aria-labelledby="admin-enquiries-heading">
            <div className="admin-panel-toolbar">
              <div>
                <h1 id="admin-enquiries-heading">Booking Enquiries</h1>
                <p>
                  Track recent requests submitted through the website booking form.
                </p>
              </div>
              <button
                type="button"
                className="admin-btn admin-btn--ghost"
                onClick={() => loadDashboardData(token)}
                disabled={dataLoading}
              >
                {dataLoading ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>

            {bookings.length === 0 ? (
              <p className="admin-empty">No booking enquiries yet.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Traveler</th>
                      <th>Trip</th>
                      <th>Travel Date</th>
                      <th>Guests</th>
                      <th>Submitted</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking.id}>
                        <td>
                          <div className="admin-stack-cell">
                            <strong>{booking.name}</strong>
                            <span>{booking.email}</span>
                            <span>{booking.phone}</span>
                          </div>
                        </td>
                        <td>
                          <div className="admin-stack-cell">
                            <strong>{booking.destination}</strong>
                            <span>{booking.package_type}</span>
                          </div>
                        </td>
                        <td>{formatDate(booking.travel_date)}</td>
                        <td>{booking.travelers}</td>
                        <td>{formatDate(booking.created_at)}</td>
                        <td>
                          <select
                            className="admin-status-select"
                            aria-label={`Status for ${booking.name}`}
                            value={booking.status}
                            disabled={busyBookingId === booking.id}
                            onChange={(event) =>
                              handleBookingStatusChange(
                                booking.id,
                                event.target.value
                              )
                            }
                          >
                            {BOOKING_STATUS_OPTIONS.map((status) => (
                              <option key={status} value={status}>
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {activeTab === 'security' && (
          <section className="admin-panel" aria-labelledby="admin-security-heading">
            <div className="admin-panel-toolbar">
              <div>
                <h1 id="admin-security-heading">Admin Password</h1>
                <p>
                  Change the password used to access this dashboard. Changing it
                  will sign out any other active admin sessions.
                </p>
              </div>
            </div>

            <form
              className="admin-security-form"
              onSubmit={handleChangePassword}
            >
              <div className="admin-field">
                <label htmlFor="current-password">Current Password</label>
                <input
                  id="current-password"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  required
                />
              </div>

              <div className="admin-field">
                <label htmlFor="new-password">New Password</label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  placeholder="Minimum 8 characters"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  required
                />
              </div>

              <div className="admin-field">
                <label htmlFor="confirm-password">Confirm New Password</label>
                <input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="admin-btn admin-btn--primary"
                disabled={passwordSaving}
              >
                {passwordSaving ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </section>
        )}
      </main>

      {editorState && (
        <AdminPackageModal
          pkg={editorState.pkg}
          destinations={destinations}
          onSave={handleSavePackage}
          onClose={() => setEditorState(null)}
        />
      )}
    </div>
  );
}

export default AdminPage;
