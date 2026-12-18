import { createContext, useContext, useEffect, useState } from 'react';

const CompareContext = createContext(null);
const COMPARE_KEY = 'robomart_compare';
const COMPARE_PROJECTS_KEY = 'robomart_compare_projects';

export function CompareProvider({ children }) {
  const [compareItems, setCompareItems] = useState(() => {
    try {
      const raw = localStorage.getItem(COMPARE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [compareProjects, setCompareProjects] = useState(() => {
    try {
      const raw = localStorage.getItem(COMPARE_PROJECTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [notice, setNotice] = useState('');

  useEffect(() => {
    localStorage.setItem(COMPARE_KEY, JSON.stringify(compareItems));
  }, [compareItems]);

  useEffect(() => {
    localStorage.setItem(COMPARE_PROJECTS_KEY, JSON.stringify(compareProjects));
  }, [compareProjects]);

  const toggleCompare = (product) => {
    setNotice('');
    setCompareItems((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) return prev.filter((p) => p.id !== product.id);
      if (prev.length >= 3) {
        setNotice('You can compare up to 3 products at once.');
        return prev;
      }
      return [...prev, product];
    });
  };

  const isInCompare = (productId) => compareItems.some((p) => p.id === productId);
  const removeCompare = (productId) =>
    setCompareItems((prev) => prev.filter((p) => p.id !== productId));
  const clearCompare = () => setCompareItems([]);

  const toggleCompareProject = (project) => {
    setNotice('');
    setCompareProjects((prev) => {
      const exists = prev.some((p) => p.id === project.id);
      if (exists) return prev.filter((p) => p.id !== project.id);
      if (prev.length >= 3) {
        setNotice('You can compare up to 3 robotics projects at once.');
        return prev;
      }
      return [...prev, project];
    });
  };

  const isProjectInCompare = (projectId) =>
    compareProjects.some((p) => p.id === projectId);
  const removeCompareProject = (projectId) =>
    setCompareProjects((prev) => prev.filter((p) => p.id !== projectId));
  const clearCompareProjects = () => setCompareProjects([]);

  return (
    <CompareContext.Provider
      value={{
        compareItems,
        notice,
        clearNotice: () => setNotice(''),
        toggleCompare,
        isInCompare,
        removeCompare,
        clearCompare,
        compareProjects,
        toggleCompareProject,
        isProjectInCompare,
        removeCompareProject,
        clearCompareProjects,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used inside CompareProvider');
  return ctx;
}
