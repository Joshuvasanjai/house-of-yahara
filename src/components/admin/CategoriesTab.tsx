import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  Tag,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import type { Category, Product } from "../../types";
import {
  Loading,
  EmptyState,
  ConfirmDialog,
} from "./AdminUI";

type CategoryWithCount = Category & {
  product_count: number;
};

export function CategoriesTab({
  onToast,
}: {
  onToast: (
    msg: string,
    type?: "success" | "error"
  ) => void;
}) {
  const [categories, setCategories] =
    useState<CategoryWithCount[]>([]);

  const [loading, setLoading] = useState(true);

  const [editing, setEditing] =
    useState<Partial<Category> | null>(null);

  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] =
    useState<CategoryWithCount | null>(null);

  const [deleteLoading, setDeleteLoading] =
    useState(false);

  /*
   * Load categories and product counts
   */
  const load = useCallback(async () => {
    setLoading(true);

    const [catRes, prodRes] = await Promise.all([
      supabase
        .from("categories")
        .select("*")
        .order("name"),

      supabase
        .from("products")
        .select("category"),
    ]);

    if (catRes.error) {
      console.error(
        "CATEGORY LOAD ERROR:",
        catRes.error
      );

      onToast(
        catRes.error.message ||
        "Failed to load categories.",
        "error"
      );

      setLoading(false);
      return;
    }

    if (prodRes.error) {
      console.error(
        "PRODUCT CATEGORY LOAD ERROR:",
        prodRes.error
      );
    }

    const cats =
      (catRes.data ?? []) as Category[];

    const prods =
      (prodRes.data ?? []) as Pick<
        Product,
        "category"
      >[];

    const counts = new Map<string, number>();

    for (const product of prods) {
      if (!product.category) continue;

      counts.set(
        product.category,
        (counts.get(product.category) ?? 0) + 1
      );
    }

    setCategories(
      cats.map((category) => ({
        ...category,
        product_count:
          counts.get(category.name) ?? 0,
      }))
    );

    setLoading(false);
  }, [onToast]);

  useEffect(() => {
    load();
  }, [load]);

  /*
   * Save category
   */
  const save = async (event: FormEvent) => {
    event.preventDefault();

    if (!editing?.name?.trim()) {
      onToast(
        "Category name is required.",
        "error"
      );
      return;
    }

    setSaving(true);

    const newName = editing.name.trim();

    try {
      /*
       * EDIT EXISTING CATEGORY
       */
      if (editing.id) {
        const {
          data: oldCategory,
          error: fetchError,
        } = await supabase
          .from("categories")
          .select("name")
          .eq("id", editing.id)
          .single();

        if (fetchError) {
          throw fetchError;
        }

        if (!oldCategory) {
          throw new Error(
            "Category could not be found."
          );
        }

        const oldName = oldCategory.name;

        /*
         * Update category
         */
        const { error: categoryError } =
          await supabase
            .from("categories")
            .update({
              name: newName,
              description:
                editing.description?.trim() ||
                null,
            })
            .eq("id", editing.id);

        if (categoryError) {
          throw categoryError;
        }

        /*
         * Update products if category name changed
         */
        if (oldName !== newName) {
          const {
            error: productError,
          } = await supabase
            .from("products")
            .update({
              category: newName,
            })
            .eq("category", oldName);

          if (productError) {
            throw productError;
          }
        }

        onToast(
          "Category updated successfully.",
          "success"
        );
      }

      /*
       * CREATE NEW CATEGORY
       */
      else {
        const { error } = await supabase
          .from("categories")
          .insert({
            name: newName,
            description:
              editing.description?.trim() ||
              null,
          });

        if (error) {
          throw error;
        }

        onToast(
          "Category created successfully.",
          "success"
        );
      }

      setEditing(null);

      await load();
    } catch (error: any) {
      console.error(
        "CATEGORY SAVE ERROR:",
        error
      );

      onToast(
        error?.message ||
        "Failed to save category.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  /*
   * DELETE CATEGORY
   *
   * IMPORTANT:
   * This is outside save().
   */
  const confirmDelete = async () => {
    if (!deleting) return;

    if (deleting.product_count > 0) {
      onToast(
        "Cannot delete: products are assigned to this category.",
        "error"
      );

      setDeleting(null);
      return;
    }

    setDeleteLoading(true);

    try {
      const { error } = await supabase
        .from("categories")
        .delete()
        .eq("id", deleting.id);

      if (error) {
        throw error;
      }

      onToast(
        "Category deleted successfully.",
        "success"
      );

      setDeleting(null);

      await load();
    } catch (error: any) {
      console.error(
        "CATEGORY DELETE ERROR:",
        error
      );

      onToast(
        error?.message ||
        "Failed to delete category.",
        "error"
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <h3 className="font-serif text-xl font-semibold text-[var(--color-heading)] dark:text-white">
          Categories
        </h3>

        <button
          onClick={() =>
            setEditing({
              name: "",
              description: "",
            })
          }
          className="btn-primary"
        >
          <Plus className="h-4 w-4" />
          Add category
        </button>
      </div>

      {/* Edit/Create form */}
      {editing && (
        <form
          onSubmit={save}
          className="card mb-6 p-5"
        >
          <div className="mb-4 flex items-center justify-between">
            <h4 className="font-serif text-lg font-semibold">
              {editing.id
                ? "Edit category"
                : "New category"}
            </h4>

            <button
              type="button"
              onClick={() => setEditing(null)}
            >
              <X className="h-5 w-5 text-ink-400" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-gray-300">
                Name
              </label>

              <input
                value={editing.name ?? ""}
                onChange={(event) =>
                  setEditing({
                    ...editing,
                    name: event.target.value,
                  })
                }
                required
                className="input-field"
                placeholder="Home"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-gray-300">
                Description
              </label>

              <input
                value={editing.description ?? ""}
                onChange={(event) =>
                  setEditing({
                    ...editing,
                    description:
                      event.target.value,
                  })
                }
                className="input-field"
                placeholder="Handcrafted home goods"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-primary mt-4"
          >
            <Save className="h-4 w-4" />

            {saving
              ? "Saving..."
              : "Save"}
          </button>
        </form>
      )}

      {/* Categories */}
      {loading ? (
        <Loading />
      ) : categories.length === 0 ? (
        <EmptyState
          message="No categories yet"
          sub="Create your first category to organize products."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <div
              key={category.id}
              className="card p-5 transition-all hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-clay-50 text-clay-600">
                  <Tag className="h-5 w-5" />
                </div>

                <div className="flex gap-1">
                  <button
                    onClick={() =>
                      setEditing(category)
                    }
                    className="btn-ghost py-1"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>

                  <button
                    onClick={() =>
                      setDeleting(category)
                    }
                    className="btn-ghost py-1 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="mt-3 font-serif text-lg font-semibold text-[var(--color-heading)] dark:text-white">
                {category.name}
              </p>

              <p className="text-sm text-[var(--color-secondaryText)]">
                {category.description ??
                  "No description"}
              </p>

              <div className="mt-3">
                <span className="rounded-full bg-ink-100 px-2.5 py-0.5 text-xs font-medium text-ink-600 dark:bg-gray-800 dark:text-gray-400">
                  {category.product_count}{" "}
                  {category.product_count === 1
                    ? "product"
                    : "products"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete confirmation */}
      <ConfirmDialog
        open={!!deleting}
        title="Delete category?"
        message={
          deleting &&
            deleting.product_count > 0
            ? `Cannot delete "${deleting.name}" — ${deleting.product_count} products are assigned to it. Reassign those products first.`
            : `Are you sure you want to delete "${deleting?.name}"? This action cannot be undone.`
        }
        loading={deleteLoading}
        onConfirm={confirmDelete}
        onCancel={() =>
          setDeleting(null)
        }
      />
    </div>
  );
}