
const ACTIVITY_KEY = "city-collection-activity";

const readActivity = () => {
  try {
    return JSON.parse(localStorage.getItem(ACTIVITY_KEY) || '{"views":[],"categories":[],"cartAdds":[]}');
  } catch {
    return { views: [], categories: [], cartAdds: [] };
  }
};

const saveActivity = (activity) => {
  localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activity));
};

export const getRecommendationActivity = () => readActivity();

export const trackCategoryView = (category) => {
  if (!category) return;

  const activity = readActivity();

  activity.categories.unshift({
    category,
    date: Date.now(),
  });

  activity.categories = activity.categories.slice(0, 50);
  saveActivity(activity);
};

export const trackProductView = (product) => {
  if (!product) return;

  const activity = readActivity();
  const productId = String(product.id || product._id || "");

  if (!productId) return;

  activity.views = [
    {
      id: productId,
      name: product.name,
      category: product.mainCategory || product.category || "",
      date: Date.now(),
    },
    ...activity.views.filter((item) => item.id !== productId),
  ].slice(0, 30);

  saveActivity(activity);
};

export const trackCartAdd = (product) => {
  if (!product) return;

  const activity = readActivity();
  const productId = String(product.id || product._id || "");

  if (!productId) return;

  activity.cartAdds.unshift({
    id: productId,
    name: product.name,
    category: product.mainCategory || product.category || "",
    date: Date.now(),
  });

  activity.cartAdds = activity.cartAdds.slice(0, 30);
  saveActivity(activity);
};
