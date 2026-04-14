// components/admin/ProductForm.tsx
'use client';

import { useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { createProduct, updateProduct } from '@/lib/actions/products';
import { Product } from '@/types/database';
import { Upload, X, Loader2, Save, ImagePlus } from 'lucide-react';
import toast from 'react-hot-toast';

interface ProductFormProps {
  product?: Product;
  onSuccess?: () => void;
}

export default function ProductForm({ product, onSuccess }: ProductFormProps) {
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(product?.image_url ?? null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) {
        handleFile(file);
        // Transfer the file to the hidden input
        const dt = new DataTransfer();
        dt.items.add(file);
        if (fileRef.current) fileRef.current.files = dt.files;
      }
    },
    [handleFile]
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      if (product) {
        formData.append('existing_image_url', product.image_url ?? '');
        await updateProduct(product.id, formData);
        toast.success('Product updated!');
      } else {
        await createProduct(formData);
        toast.success('Product created!');
        formRef.current?.reset();
        setImagePreview(null);
      }
      onSuccess?.();
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
      {/* Image Upload */}
      <div>
        <label className="block text-sm font-medium text-dark-700 mb-2">
          Product Image
        </label>
        <div
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onClick={() => fileRef.current?.click()}
          className={`relative cursor-pointer rounded-xl border-2 border-dashed transition-all duration-200 overflow-hidden
            ${dragOver ? 'border-brand-500 bg-brand-50' : 'border-dark-200 hover:border-brand-400 bg-dark-50 hover:bg-brand-50/50'}`}
        >
          {imagePreview ? (
            <div className="relative h-48 w-full">
              <Image src={imagePreview} alt="Preview" fill className="object-cover" />
              <div className="absolute inset-0 bg-black/30 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                <div className="bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 flex items-center gap-2 text-sm font-medium">
                  <ImagePlus className="w-4 h-4" />
                  Change Image
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setImagePreview(null); if (fileRef.current) fileRef.current.value = ''; }}
                className="absolute top-2 right-2 w-7 h-7 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-red-50 transition-colors"
              >
                <X className="w-4 h-4 text-dark-600" />
              </button>
            </div>
          ) : (
            <div className="h-40 flex flex-col items-center justify-center gap-3 text-dark-400">
              <div className="w-12 h-12 rounded-full bg-dark-100 flex items-center justify-center">
                <Upload className="w-5 h-5" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-dark-600">Drop image here or click to upload</p>
                <p className="text-xs text-dark-400 mt-0.5">PNG, JPG, WEBP up to 5MB</p>
              </div>
            </div>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          name="image"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
      </div>

      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-dark-700 mb-2">
          Title <span className="text-red-500">*</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          defaultValue={product?.title}
          required
          placeholder="e.g. Grilled Salmon Platter"
          className="input-field"
        />
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-dark-700 mb-2">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          defaultValue={product?.description ?? ''}
          rows={3}
          placeholder="Describe this deal..."
          className="input-field resize-none"
        />
      </div>

      {/* Price */}
      <div>
        <label htmlFor="price" className="block text-sm font-medium text-dark-700 mb-2">
          Price ($) <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400 font-medium">$</span>
          <input
            id="price"
            name="price"
            type="number"
            step="0.01"
            min="0"
            defaultValue={product?.price}
            required
            placeholder="0.00"
            className="input-field pl-8"
          />
        </div>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            {product ? 'Updating...' : 'Creating...'}
          </>
        ) : (
          <>
            <Save className="w-4 h-4" />
            {product ? 'Update Product' : 'Create Product'}
          </>
        )}
      </button>
    </form>
  );
}
