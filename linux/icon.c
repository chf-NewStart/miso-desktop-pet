// Build-time launcher icon from the first Miso sprite.
#include <cairo.h>
#include "../pet.h"
int main(int argc, char **argv) {
    if (argc != 2) return 1;
    cairo_surface_t *sprite = cairo_image_surface_create_from_png("miso.png");
    if (cairo_surface_status(sprite) != CAIRO_STATUS_SUCCESS) return 1;
    cairo_surface_t *icon = cairo_image_surface_create(CAIRO_FORMAT_ARGB32, PET_HEIGHT*2, PET_HEIGHT*2);
    cairo_t *cr = cairo_create(icon);
    cairo_set_source_surface(cr, sprite, PET_HEIGHT - PET_WIDTH, 0);
    cairo_paint(cr);
    int status = cairo_surface_write_to_png(icon, argv[1]);
    cairo_destroy(cr);
    cairo_surface_destroy(icon);
    cairo_surface_destroy(sprite);
    return status != CAIRO_STATUS_SUCCESS;
}
