import { Plus, Trash2, Upload, X } from 'lucide-react';
import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { STUDIO_IMAGE_PRESETS } from '../data/seed';
import { Product, ProductSpec, ProductStatus } from '../types/store';
import { isSafeImageUrl, SmartImage } from './SmartImage';

interface ProductEditorModalProps {
  open: boolean;
  product: Product | null;
  categories: string[];
  currencySymbol: string;
  onClose: () => void;
  onSave: (product: Product, isNew: boolean) => void;
}

export function ProductEditorModal({
  open,
  product,
  categories,
  currencySymbol,
  onClose,
  onSave,
}: ProductEditorModalProps) {
  const isNew = !product;
  const fallbackCategory = categories[0] || 'General';

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState(fallbackCategory);
  const [status, setStatus] = useState<ProductStatus>('published');
  const [price, setPrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [stock, setStock] = useState('10');
  const [badge, setBadge] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [variantsText, setVariantsText] = useState('Standard');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [customImageInput, setCustomImageInput] = useState('');
  const [specs, setSpecs] = useState<ProductSpec[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (product) {
      setName(product.name);
      setSku(product.sku);
      setCategory(product.category || fallbackCategory);
      setStatus(product.status || 'published');
      setPrice(product.price > 0 ? String(product.price) : '');
      setCompareAtPrice(
        product.compareAtPrice && product.compareAtPrice > 0
          ? String(product.compareAtPrice)
          : ''
      );
      setStock(String(product.stock));
      setBadge(product.badge || '');
      setShortDescription(product.shortDescription || '');
      setDescription(product.description || '');
      setVariantsText(
        product.variants.length > 0 ? product.variants.join(', ') : 'Standard'
      );
      setImageUrl(product.image || '');
      setCustomImageInput(
        product.image && product.image.startsWith('http') ? product.image : ''
      );
      setSpecs(product.specs.length > 0 ? product.specs : []);
    } else {
      setName('');
      setSku(`BV-${Math.floor(100 + Math.random() * 900)}`);
      setCategory(fallbackCategory);
      setStatus('published');
      setPrice('');
      setCompareAtPrice('');
      setStock('10');
      setBadge('');
      setShortDescription('');
      setDescription('');
      setVariantsText('Physical Trade');
      setImageUrl('');
      setCustomImageInput('');
      setSpecs([
        { label: 'Rarity', value: '' },
        { label: 'Fruit Type', value: '' },
      ]);
    }
  }, [open, product, fallbackCategory]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Please upload a JPG, PNG, or WebP image file.');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image file must be under 5 MB.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const maxWidth = 900;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setError('Could not process that image file.');
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.78);
        if (compressed.length > 520000) {
          setError('Image is too large for cloud storage. Please use a smaller photo or image URL.');
          return;
        }
        setError('');
        setImageUrl(compressed);
        setCustomImageInput('');
      };
      img.onerror = () => {
        setError('Could not process that image file.');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleApplyImageUrl = () => {
    const trimmed = customImageInput.trim();
    if (!trimmed) return;
    if (!isSafeImageUrl(trimmed) || !trimmed.startsWith('https://')) {
      setError('Only secure https:// image URLs are allowed.');
      return;
    }
    setError('');
    setImageUrl(trimmed);
  };

  const handleSpecChange = (
    index: number,
    field: 'label' | 'value',
    value: string
  ) => {
    setSpecs((prev) =>
      prev.map((spec, i) => (i === index ? { ...spec, [field]: value } : spec))
    );
  };

  const handleAddSpec = () => {
    setSpecs((prev) => [...prev, { label: '', value: '' }]);
  };

  const handleRemoveSpec = (index: number) => {
    setSpecs((prev) => prev.filter((_, i) => i !== index));
  };

  const submitWithStatus = (targetStatus: ProductStatus) => {
    const trimmedName = name.trim();
    const parsedPrice = Number.parseFloat(price);
    const parsedStock = Number.parseInt(stock, 10);
    const parsedCompare = compareAtPrice.trim()
      ? Number.parseFloat(compareAtPrice)
      : undefined;

    if (!trimmedName) {
      setError('Please enter a product name.');
      return;
    }
    if (
      targetStatus === 'published' &&
      (!Number.isFinite(parsedPrice) || parsedPrice <= 0)
    ) {
      setError('Please enter a valid price greater than 0 before publishing.');
      return;
    }

    const variants = variantsText
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);

    const cleanedSpecs = specs
      .map((s) => ({ label: s.label.trim(), value: s.value.trim() }))
      .filter((s) => s.label && s.value);

    const saved: Product = {
      id: product?.id || `prod-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      sku: sku.trim() || `KG-${Math.floor(100 + Math.random() * 900)}`,
      name: trimmedName,
      category: category || fallbackCategory,
      status: targetStatus,
      price: Number.isFinite(parsedPrice) && parsedPrice >= 0 ? parsedPrice : 0,
      compareAtPrice:
        parsedCompare && Number.isFinite(parsedCompare) && parsedCompare > 0
          ? parsedCompare
          : undefined,
      stock: Number.isFinite(parsedStock) && parsedStock >= 0 ? parsedStock : 0,
      badge: badge.trim() || undefined,
      shortDescription:
        shortDescription.trim() ||
        description.trim().slice(0, 88) ||
        'Product summary pending.',
      description:
        description.trim() ||
        shortDescription.trim() ||
        'Detailed product description pending.',
      image: imageUrl.trim() && isSafeImageUrl(imageUrl.trim()) ? imageUrl.trim() : '',
      variants: variants.length > 0 ? variants : ['Standard'],
      specs: cleanedSpecs,
      featured: product?.featured ?? true,
    };

    onSave(saved, isNew);
    onClose();
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitWithStatus(status);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/45 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-editor-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-in flex max-h-[92vh] w-full max-w-[780px] flex-col overflow-hidden rounded-lg bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4">
          <div>
            <h2
              id="product-editor-title"
              className="text-base font-semibold text-[#111827]"
            >
              {isNew ? 'Add New Product' : `Edit Product · ${product.sku}`}
            </h2>
            <p className="text-xs text-[#525866]">
              Published products appear live on the storefront; drafts stay private in Admin.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product editor"
            className="flex h-9 w-9 items-center justify-center rounded-md text-[#525866] hover:bg-[#F1F2F4] hover:text-[#111827]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Form body */}
        <form
          onSubmit={handleFormSubmit}
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
            {error && (
              <p
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                {error}
              </p>
            )}

            {/* Basic Identity */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="sm:col-span-6">
                <label
                  htmlFor="ed-name"
                  className="block text-xs font-medium text-[#111827]"
                >
                  Product Name *
                </label>
                <input
                  id="ed-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Walnut Desk Organizer"
                  className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15"
                />
              </div>

              <div className="sm:col-span-3">
                <label
                  htmlFor="ed-sku"
                  className="block text-xs font-medium text-[#111827]"
                >
                  SKU Code
                </label>
                <input
                  id="ed-sku"
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="KG-101"
                  className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm tabular-nums text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-3">
                <label
                  htmlFor="ed-status"
                  className="block text-xs font-medium text-[#111827]"
                >
                  Visibility
                </label>
                <select
                  id="ed-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProductStatus)}
                  className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#E5E7EB] bg-white px-2.5 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft Slot</option>
                </select>
              </div>
            </div>

            {/* Category, Pricing, Stock, Badge */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-12">
              <div className="col-span-2 sm:col-span-4">
                <label
                  htmlFor="ed-cat"
                  className="block text-xs font-medium text-[#111827]"
                >
                  Category
                </label>
                <select
                  id="ed-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#E5E7EB] bg-white px-2.5 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                  {!categories.includes(category) && (
                    <option value={category}>{category}</option>
                  )}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="ed-price"
                  className="block text-xs font-medium text-[#111827]"
                >
                  Price ({currencySymbol})
                </label>
                <input
                  id="ed-price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="48"
                  className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm tabular-nums text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="ed-compare"
                  className="block text-xs font-medium text-[#111827]"
                >
                  Compare ({currencySymbol})
                </label>
                <input
                  id="ed-compare"
                  type="number"
                  min="0"
                  step="0.01"
                  value={compareAtPrice}
                  onChange={(e) => setCompareAtPrice(e.target.value)}
                  placeholder="60"
                  className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm tabular-nums text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="ed-stock"
                  className="block text-xs font-medium text-[#111827]"
                >
                  Stock Qty
                </label>
                <input
                  id="ed-stock"
                  type="number"
                  min="0"
                  step="1"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm tabular-nums text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="ed-badge"
                  className="block text-xs font-medium text-[#111827]"
                >
                  Tag (optional)
                </label>
                <input
                  id="ed-badge"
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="New"
                  className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                />
              </div>
            </div>

            {/* Descriptions & Variants */}
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="ed-short"
                  className="block text-xs font-medium text-[#111827]"
                >
                  Short Summary (shown on product cards)
                </label>
                <input
                  id="ed-short"
                  type="text"
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="One concise sentence describing the product."
                  className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ed-desc"
                  className="block text-xs font-medium text-[#111827]"
                >
                  Full Description (shown inside product details)
                </label>
                <textarea
                  id="ed-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Materials, dimensions, care instructions, and key features..."
                  className="mt-1.5 w-full rounded-md border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ed-variants"
                  className="block text-xs font-medium text-[#111827]"
                >
                  Options / Variants (comma separated)
                </label>
                <input
                  id="ed-variants"
                  type="text"
                  value={variantsText}
                  onChange={(e) => setVariantsText(e.target.value)}
                  placeholder="Charcoal, Natural Oak, Brushed Steel"
                  className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                />
              </div>
            </div>

            {/* Product Image Picker */}
            <div className="border-t border-[#E5E7EB] pt-5">
              <p className="text-xs font-semibold text-[#111827]">
                Product Image
              </p>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="aspect-[4/3] overflow-hidden rounded-md border border-[#E5E7EB] bg-[#F1F2F4] sm:col-span-4">
                  <SmartImage
                    src={imageUrl}
                    alt={name || 'Product preview'}
                    fallbackTitle="No image selected"
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="space-y-3 sm:col-span-8">
                  <div className="flex flex-wrap items-center gap-2">
                    {STUDIO_IMAGE_PRESETS.map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => {
                          setImageUrl(preset.url);
                          setCustomImageInput('');
                        }}
                        title={`Use ${preset.label}`}
                        className={`h-11 w-14 overflow-hidden rounded border-2 transition-colors ${
                          imageUrl === preset.url
                            ? 'border-[#0F4C81]'
                            : 'border-transparent hover:border-[#9CA3AF]'
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={preset.label}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                    <label className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-md border border-dashed border-[#9CA3AF] bg-[#FAFAFA] px-3.5 text-xs font-medium text-[#111827] hover:border-[#0F4C81]">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      Upload Image
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageUpload}
                        className="sr-only"
                      />
                    </label>
                    {imageUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setImageUrl('');
                          setCustomImageInput('');
                        }}
                        className="inline-flex h-11 items-center rounded-md border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-red-600 hover:border-red-300 hover:bg-red-50"
                      >
                        Remove Image
                      </button>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <label htmlFor="ed-img-url" className="sr-only">
                      Paste image URL
                    </label>
                    <input
                      id="ed-img-url"
                      type="url"
                      value={customImageInput}
                      onChange={(e) => setCustomImageInput(e.target.value)}
                      placeholder="Or paste an image URL (https://...)"
                      className="min-h-[38px] flex-1 rounded-md border border-[#E5E7EB] px-3 text-xs text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleApplyImageUrl}
                      className="min-h-[38px] rounded-md border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#111827] hover:border-[#111827] whitespace-nowrap"
                    >
                      Use URL
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Specifications Table Editor */}
            <div className="border-t border-[#E5E7EB] pt-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#111827]">
                  Specifications
                </p>
                <button
                  type="button"
                  onClick={handleAddSpec}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#0F4C81] hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add Row
                </button>
              </div>
              {specs.length > 0 && (
                <div className="mt-3 space-y-2">
                  {specs.map((spec, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={spec.label}
                        onChange={(e) =>
                          handleSpecChange(index, 'label', e.target.value)
                        }
                        placeholder="Label (e.g. Weight)"
                        className="min-h-[36px] w-1/3 rounded-md border border-[#E5E7EB] px-2.5 text-xs text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={spec.value}
                        onChange={(e) =>
                          handleSpecChange(index, 'value', e.target.value)
                        }
                        placeholder="Value (e.g. 420 g)"
                        className="min-h-[36px] flex-1 rounded-md border border-[#E5E7EB] px-2.5 text-xs text-[#111827] focus:border-[#0F4C81] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveSpec(index)}
                        aria-label="Remove specification row"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[#6B7280] hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sticky Footer Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] bg-[#FAFAFA] px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-md border border-[#E5E7EB] bg-white px-4 text-sm font-medium text-[#525866] hover:border-[#111827] hover:text-[#111827]"
            >
              Cancel
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => submitWithStatus('draft')}
                className="min-h-[40px] rounded-md border border-[#E5E7EB] bg-white px-4 text-sm font-medium text-[#111827] hover:border-[#111827]"
              >
                Save as Draft
              </button>
              <button
                type="button"
                onClick={() => submitWithStatus('published')}
                className="min-h-[40px] rounded-md bg-[#0F4C81] px-5 text-sm font-medium text-white hover:bg-[#0B3A63]"
              >
                {isNew ? 'Publish Product' : 'Save & Publish'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
