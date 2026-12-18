import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';

const WishlistContext = createContext(null);
const WISHLIST_KEY = 'robomart_wishlist';
const FAV_PROJECTS_KEY = 'robomart_favorite_projects';

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [favoriteProjects, setFavoriteProjects] = useState(() => {
    try {
      const raw = localStorage.getItem(FAV_PROJECTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem(FAV_PROJECTS_KEY, JSON.stringify(favoriteProjects));
  }, [favoriteProjects]);

  const toggleWishlist = (product) => {
    setWishlist((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) return prev.filter((p) => p.id !== product.id);
      return [...prev, product];
    });
  };

  const isInWishlist = (productId) => wishlist.some((p) => p.id === productId);
  const removeFromWishlist = (productId) =>
    setWishlist((prev) => prev.filter((p) => p.id !== productId));

  const toggleFavoriteProject = (project) => {
    const exists = favoriteProjects.some((p) => p.id === project.id);
    const nextState = !exists;
    setFavoriteProjects((prev) =>
      exists ? prev.filter((p) => p.id !== project.id) : [...prev, project]
    );
    api.toggleProjectFavorite(project.id, nextState).catch(() => {});
    return nextState;
  };

  const isFavoriteProject = (projectId) =>
    favoriteProjects.some((p) => p.id === projectId);
  const removeFavoriteProject = (projectId) =>
    setFavoriteProjects((prev) => prev.filter((p) => p.id !== projectId));

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        toggleWishlist,
        isInWishlist,
        removeFromWishlist,
        favoriteProjects,
        toggleFavoriteProject,
        isFavoriteProject,
        removeFavoriteProject,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider');
  return ctx;
}
