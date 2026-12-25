import { createRoute } from "@tanstack/react-router";
import { Route as rootRoute } from "../../../../../routes/root";
import { handleGetImage, handleUploadDefinitionImage } from "../../../../../server/api/images";

/** GET /api/images/ingredients/:file — serves a definition's picture. */
export const getDefinitionImageRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/api/images/ingredients/$file",
  server: {
    handlers: {
      GET: ({ request, params }) => handleGetImage("definition", params.file, request),
    },
  },
});

/** POST /api/ingredients/:id/image — multipart upload replacing a definition's picture. */
export const uploadDefinitionImageRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/api/ingredients/$id/image",
  server: {
    handlers: {
      POST: ({ request, params }) => handleUploadDefinitionImage(request, params.id),
    },
  },
});
