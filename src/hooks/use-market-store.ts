import { useCallback, useEffect, useMemo, useState } from "react";
import { cloudDocNames, createCloudProduct, deleteCloudProduct, fetchFirestoreProducts, mergeFirestoreProducts, updateCloudProduct } from "@/lib/firestore-products";
import {
  FAVS_KEY,
  applyOwnerPrices,
  withHistory,
  PRODUCTS_KEY,
  defaultProducts,
  deleteProductById,
  readStored,
  refreshMarketDates,
  saveProduct,
  todayFormatted,
  toggleFavoriteId,
  type Product,
  type ProductInput,
} from "@/lib/market";

function persist(products: Product[], favorites: number[]) {
  try {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
    localStorage.setItem(FAVS_KEY, JSON.stringify(favorites));
  } catch {
    /* storage unavailable */
  }
}

/**
 * Reads saved data after hydration (avoids SSR mismatch). Storage is only
 * written when the user acts, except the owner's requested date-only refresh.
 * Existing product fields and favorites are preserved.
 */
export function useMarketStore() {
  const [localProducts, setProducts] = useState<Product[]>(defaultProducts);
  const [cloudProducts, setCloudProducts] = useState<Product[]>([]);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [cloudLoaded, setCloudLoaded] = useState(false);
  const [hiddenCloudIds, setHiddenCloudIds] = useState<number[]>([]);
  const products = useMemo(() => applyOwnerPrices(mergeFirestoreProducts(localProducts, cloudProducts))
    .filter((product) => !hiddenCloudIds.includes(product.id)), [localProducts, cloudProducts, hiddenCloudIds]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = readStored(localStorage.getItem(PRODUCTS_KEY), defaultProducts);
      const refreshed = refreshMarketDates(stored);
      setProducts(applyOwnerPrices(refreshed));
      if (refreshed.some((product, index) => product !== stored[index])) {
        localStorage.setItem(PRODUCTS_KEY, JSON.stringify(refreshed));
      }
      setFavorites(readStored(localStorage.getItem(FAVS_KEY), [] as number[]));
      setHiddenCloudIds(readStored(localStorage.getItem("market_pal_hidden_cloud"), [] as number[]));
    } catch {
      /* storage unavailable */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchFirestoreProducts(controller.signal).then((records) => {
      setCloudProducts(records);
      setCloudLoaded(true);
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) setCloudError(error instanceof Error ? error.message : "Firebase products could not be loaded.");
    });
    return () => controller.abort();
  }, []);

  const toggleFavorite = useCallback(
    (id: number) => {
      const next = toggleFavoriteId(favorites, id);
      setFavorites(next);
      persist(localProducts, next);
    },
    [favorites, localProducts],
  );

  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminStatus, setAdminStatus] = useState<string | null>(null);

  const hide = useCallback((id: number) => {
    setHiddenCloudIds((prev) => {
      const next = prev.includes(id) ? prev : [...prev, id];
      try { localStorage.setItem("market_pal_hidden_cloud", JSON.stringify(next)); } catch { /* storage unavailable */ }
      return next;
    });
  }, []);

  /** Drop a device-only copy so the shared Firebase record shows instead. */
  const dropLocalCopy = (list: Product[], id: number) => {
    const original = defaultProducts.find((p) => p.id === id);
    return original ? list.map((p) => (p.id === id ? original : p)) : list.filter((p) => p.id !== id);
  };

  const upsert = useCallback(
    async (input: ProductInput, editId: number | null) => {
      const existing = editId !== null ? products.find((product) => product.id === editId) : undefined;
      const preservedInput = existing?.pricing ? { ...input, pricing: existing.pricing } : input;
      if (!adminToken) {
        const base = editId !== null && !localProducts.some((product) => product.id === editId)
          ? [...localProducts, ...products.filter((product) => product.id === editId)] : localProducts;
        const next = saveProduct(base, preservedInput, editId);
        setProducts(next);
        persist(next, favorites);
        return;
      }
      const base = { ...preservedInput, updated: todayFormatted() };
      const data = { ...base, history: withHistory(products.find((p) => p.id === editId), base) };
      setAdminStatus("Saving to Firebase…");
      try {
        const docName = editId !== null ? cloudDocNames.get(editId) : undefined;
        let saved: Product;
        if (editId !== null && docName) {
          saved = await updateCloudProduct(docName, editId, data, adminToken);
          setCloudProducts((prev) => prev.map((p) => (p.id === editId ? saved : p)));
        } else {
          saved = await createCloudProduct(data, adminToken);
          setCloudProducts((prev) => [saved, ...prev.filter((p) => p.id !== saved.id)]);
        }
        let nextFavs = favorites;
        if (editId !== null && saved.id !== editId) {
          hide(editId);
          if (favorites.includes(editId)) nextFavs = favorites.map((f) => (f === editId ? saved.id : f));
        }
        const nextLocal = editId !== null ? dropLocalCopy(localProducts, editId) : localProducts;
        setProducts(nextLocal);
        setFavorites(nextFavs);
        persist(nextLocal, nextFavs);
        setAdminStatus(`Saved "${saved.name}" to Firebase — visible to all visitors.`);
      } catch (error) {
        setAdminStatus(error instanceof Error ? error.message : "Firebase could not save this change.");
        throw error;
      }
    },
    [adminToken, favorites, products, localProducts, hide],
  );

  const remove = useCallback(
    async (id: number) => {
      const docName = cloudDocNames.get(id);
      if (adminToken && docName) {
        setAdminStatus("Deleting from Firebase…");
        try {
          await deleteCloudProduct(docName, adminToken);
          cloudDocNames.delete(id);
          setCloudProducts((prev) => prev.filter((p) => p.id !== id));
          setAdminStatus("Deleted from Firebase for all visitors.");
        } catch (error) {
          setAdminStatus(error instanceof Error ? error.message : "Firebase could not delete this product.");
          return;
        }
      }
      const r = deleteProductById(localProducts, favorites, id);
      if (defaultProducts.some((p) => p.id === id) || cloudProducts.some((p) => p.id === id)) hide(id);
      setProducts(r.products);
      setFavorites(r.favorites);
      persist(r.products, r.favorites);
    },
    [adminToken, favorites, localProducts, cloudProducts, hide],
  );

  return { products, favorites, ready, cloudError, cloudLoaded, toggleFavorite, upsert, remove, adminStatus, setAdminToken };
}
