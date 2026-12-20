import { useEffect, useRef, useState } from 'react';
import { ApiError } from '../services/api.js';

const PACKAGE_TYPES = [
  'Domestic',
  'International',
  'Honeymoon',
  'Family',
  'Umrah',
];

const PRESET_IMAGES = [
  { label: 'Bali', url: '/images/Bali.avif' },
  { label: 'Dubai', url: '/images/Dubai.avif' },
  { label: 'Goa', url: '/images/Goa.avif' },
  { label: 'Maldives', url: '/images/Maldives.avif' },
  { label: 'Paris', url: '/images/Paris.avif' },
];

const CUSTOM_DESTINATION = '__custom__';

function buildInitialState(pkg, destinations) {
  const matchedDestination = pkg?.destination
    ? destinations.find(
        (item) => item.name.toLowerCase() === pkg.destination.toLowerCase()
      )
    : null;

  return {
    title: pkg?.title || '',
    destination: matchedDestination?.name || pkg?.destination || '',
    country: pkg?.country || '',
    package_type: pkg?.package_type || 'International',
    days: pkg?.days || '',
    price: pkg?.price !== null && pkg?.price !== undefined ? String(pkg.price) : '',
    old_price:
      pkg?.old_price !== null && pkg?.old_price !== undefined
        ? String(pkg.old_price)
        : '',
    description: pkg?.description || '',
    image_url: pkg?.image_url || '',
    is_active: pkg ? Boolean(pkg.is_active) : true,
  };
}

function AdminPackageModal({ pkg, destinations, onSave, onClose }) {
  const isEditing = Boolean(pkg);
  const [formData, setFormData] = useState(() =>
    buildInitialState(pkg, destinations)
  );
  const [useCustomDestination, setUseCustomDestination] = useState(() => {
    if (!pkg?.destination) return false;
    return !destinations.some(
      (item) => item.name.toLowerCase() === pkg.destination.toLowerCase()
    );
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [previewFailed, setPreviewFailed] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const dialog = dialogRef.current;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable =
        dialog?.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])'
        ) ?? [];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (!first) return;
      if (!dialog?.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.body.style.overflow = 'hidden';
    dialog?.querySelector('input:not([disabled])')?.focus();
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  function clearError(name) {
    setFormError('');
    if (fieldErrors[name]) {
      setFieldErrors((current) => ({ ...current, [name]: '' }));
    }
  }

  function handleChange(event) {
    const { name, type, value, checked } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (name === 'image_url') {
      setPreviewFailed(false);
    }
    clearError(name);
  }

  function handleDestinationSelect(event) {
    const value = event.target.value;

    if (value === CUSTOM_DESTINATION) {
      setUseCustomDestination(true);
      setFormData((current) => ({ ...current, destination: '' }));
      clearError('destination');
      return;
    }

    setUseCustomDestination(false);
    const match = destinations.find((item) => item.name === value);
    const nextCountry = match?.country || '';
    const presetImage = PRESET_IMAGES.find(
      (item) => item.label.toLowerCase() === value.toLowerCase()
    );

    setFormData((current) => ({
      ...current,
      destination: value,
      country: nextCountry || current.country,
      package_type:
        nextCountry.toLowerCase() === 'india' &&
        current.package_type === 'International'
          ? 'Domestic'
          : current.package_type,
      image_url: current.image_url || presetImage?.url || '',
    }));
    if (!formData.image_url && presetImage) {
      setPreviewFailed(false);
    }
    clearError('destination');
  }

  function validateClient() {
    const errors = {};

    if (formData.title.trim().length < 2) {
      errors.title = 'Enter a package title (at least 2 characters).';
    }
    if (!formData.destination.trim()) {
      errors.destination = 'Choose or enter a destination.';
    }

    const price = formData.price.trim() === '' ? null : Number(formData.price);
    const oldPrice =
      formData.old_price.trim() === '' ? null : Number(formData.old_price);

    if (price !== null && (!Number.isInteger(price) || price < 0)) {
      errors.price = 'Price must be a whole number in INR.';
    }
    if (oldPrice !== null && (!Number.isInteger(oldPrice) || oldPrice < 0)) {
      errors.old_price = 'Original price must be a whole number in INR.';
    }
    if (
      price !== null &&
      oldPrice !== null &&
      price > 0 &&
      oldPrice > 0 &&
      oldPrice < price
    ) {
      errors.old_price =
        'Original price should be greater than or equal to the selling price.';
    }

    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const clientErrors = validateClient();

    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setFormError('Please review the highlighted fields.');
      return;
    }

    setSaving(true);
    setFormError('');
    setFieldErrors({});

    const payload = {
      title: formData.title.trim(),
      destination: formData.destination.trim(),
      country: formData.country.trim(),
      package_type: formData.package_type,
      days: formData.days.trim(),
      price: formData.price.trim() === '' ? null : Number(formData.price),
      old_price:
        formData.old_price.trim() === '' ? null : Number(formData.old_price),
      description: formData.description.trim(),
      image_url: formData.image_url.trim(),
      is_active: formData.is_active,
    };

    try {
      await onSave(payload);
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.errors) {
        setFieldErrors(requestError.errors);
      }
      setFormError(
        requestError instanceof Error
          ? requestError.message
          : 'Could not save this package.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <section
        className="admin-modal"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="package-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="admin-modal-header">
          <div>
            <span className="admin-eyebrow">
              {isEditing ? 'EDIT PACKAGE' : 'NEW PACKAGE'}
            </span>
            <h2 id="package-modal-title">
              {isEditing ? pkg.title : 'Add Travel Package'}
            </h2>
          </div>
          <button
            type="button"
            className="admin-modal-close"
            onClick={onClose}
            aria-label="Close package editor"
          >
            &times;
          </button>
        </div>

        <form className="admin-modal-form" onSubmit={handleSubmit}>
          <div className="admin-field admin-field--full">
            <label htmlFor="pkg-title">Package Title</label>
            <input
              id="pkg-title"
              name="title"
              type="text"
              placeholder="e.g. Bali Escape"
              value={formData.title}
              onChange={handleChange}
              maxLength={150}
              required
            />
            {fieldErrors.title && (
              <span className="admin-field-error">{fieldErrors.title}</span>
            )}
          </div>

          <div className="admin-field">
            <label htmlFor="pkg-destination">Destination</label>
            {!useCustomDestination ? (
              <select
                id="pkg-destination"
                value={formData.destination}
                onChange={handleDestinationSelect}
                required
              >
                <option value="">Select destination</option>
                {destinations.map((item) => (
                  <option key={item.id ?? item.name} value={item.name}>
                    {item.name}
                  </option>
                ))}
                <option value={CUSTOM_DESTINATION}>
                  + Add new destination...
                </option>
              </select>
            ) : (
              <div className="admin-inline-destination">
                <input
                  id="pkg-destination"
                  name="destination"
                  type="text"
                  placeholder="Enter destination name"
                  value={formData.destination}
                  onChange={handleChange}
                  maxLength={100}
                  required
                />
                <button
                  type="button"
                  className="admin-link-btn"
                  onClick={() => {
                    setUseCustomDestination(false);
                    setFormData((current) => ({ ...current, destination: '' }));
                  }}
                >
                  Choose existing
                </button>
              </div>
            )}
            {fieldErrors.destination && (
              <span className="admin-field-error">{fieldErrors.destination}</span>
            )}
          </div>

          <div className="admin-field">
            <label htmlFor="pkg-country">Country</label>
            <input
              id="pkg-country"
              name="country"
              type="text"
              placeholder="e.g. Indonesia"
              value={formData.country}
              onChange={handleChange}
              maxLength={100}
            />
            {fieldErrors.country && (
              <span className="admin-field-error">{fieldErrors.country}</span>
            )}
          </div>

          <div className="admin-field">
            <label htmlFor="pkg-type">Category</label>
            <select
              id="pkg-type"
              name="package_type"
              value={formData.package_type}
              onChange={handleChange}
            >
              {PACKAGE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {fieldErrors.package_type && (
              <span className="admin-field-error">
                {fieldErrors.package_type}
              </span>
            )}
          </div>

          <div className="admin-field">
            <label htmlFor="pkg-days">Duration (Days / Nights)</label>
            <input
              id="pkg-days"
              name="days"
              type="text"
              placeholder="e.g. 5 Days / 4 Nights"
              value={formData.days}
              onChange={handleChange}
              maxLength={30}
            />
            {fieldErrors.days && (
              <span className="admin-field-error">{fieldErrors.days}</span>
            )}
          </div>

          <div className="admin-field">
            <label htmlFor="pkg-price">Selling Price (INR)</label>
            <input
              id="pkg-price"
              name="price"
              type="number"
              inputMode="numeric"
              min="0"
              step="1"
              placeholder="e.g. 49999"
              value={formData.price}
              onChange={handleChange}
            />
            {fieldErrors.price && (
              <span className="admin-field-error">{fieldErrors.price}</span>
            )}
          </div>

          <div className="admin-field">
            <label htmlFor="pkg-old-price">Original Price (INR, optional)</label>
            <input
              id="pkg-old-price"
              name="old_price"
              type="number"
              inputMode="numeric"
              min="0"
              step="1"
              placeholder="e.g. 59999"
              value={formData.old_price}
              onChange={handleChange}
            />
            {fieldErrors.old_price && (
              <span className="admin-field-error">{fieldErrors.old_price}</span>
            )}
          </div>

          <div className="admin-field admin-field--full">
            <label htmlFor="pkg-description">Short Description</label>
            <textarea
              id="pkg-description"
              name="description"
              rows={3}
              placeholder="Brief highlights shown on the package card."
              value={formData.description}
              onChange={handleChange}
              maxLength={600}
            />
            {fieldErrors.description && (
              <span className="admin-field-error">{fieldErrors.description}</span>
            )}
          </div>

          <div className="admin-field admin-field--full">
            <label htmlFor="pkg-image">Image Path or URL</label>
            <input
              id="pkg-image"
              name="image_url"
              type="text"
              placeholder="/images/Bali.avif or https://..."
              value={formData.image_url}
              onChange={handleChange}
              maxLength={500}
            />
            <div className="admin-image-presets">
              <span>Quick pick:</span>
              {PRESET_IMAGES.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  className={
                    formData.image_url === preset.url ? 'is-selected' : ''
                  }
                  onClick={() => {
                    setFormData((current) => ({
                      ...current,
                      image_url: preset.url,
                    }));
                    setPreviewFailed(false);
                    clearError('image_url');
                  }}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            {fieldErrors.image_url && (
              <span className="admin-field-error">{fieldErrors.image_url}</span>
            )}
            {formData.image_url.trim() && !previewFailed && (
              <div className="admin-image-preview">
                <img
                  src={formData.image_url.trim()}
                  alt="Package preview"
                  onError={() => setPreviewFailed(true)}
                />
              </div>
            )}
            {formData.image_url.trim() && previewFailed && (
              <span className="admin-field-hint">
                Preview unavailable for this path or URL.
              </span>
            )}
          </div>

          <label className="admin-checkbox admin-field--full">
            <input
              type="checkbox"
              name="is_active"
              checked={formData.is_active}
              onChange={handleChange}
            />
            <span>Publish this package on the public website</span>
          </label>

          {formError && (
            <p className="admin-banner is-error admin-field--full" role="alert">
              {formError}
            </p>
          )}

          <div className="admin-modal-actions admin-field--full">
            <button
              type="button"
              className="admin-btn admin-btn--ghost"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Create Package'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default AdminPackageModal;
