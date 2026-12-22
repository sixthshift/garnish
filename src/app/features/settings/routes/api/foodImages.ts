import { createRoute } from "@tanstack/react-router";
import { Route as rootRoute } from "../../../../../routes/root";
import { handleGetImage, handleUploadFoodImage } from "../../../../../server/api/images";

/** GET /api/images/foods/:file — serves a food's picture. */
export const getFoodImageRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/api/images/foods/$file",
  server: {
    handlers: {
      GET: ({ request, params }) => handleGetImage("food", params.file, request),
    },
  },
});

/** POST /api/foods/:id/image — multipart upload replacing a food's picture. */
export const uploadFoodImageRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/api/foods/$id/image",
  server: {
    handlers: {
      POST: ({ request, params }) => handleUploadFoodImage(request, params.id),
    },
  },
});
