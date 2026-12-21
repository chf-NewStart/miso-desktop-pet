#ifndef MISO_ARTWORK_H
#define MISO_ARTWORK_H

// PNG resources are decoded on demand by the system Windows Imaging Component.
// Both WIC and UpdateLayeredWindow use premultiplied BGRA, including soft edges.
#include <wincodec.h>
#include "resources.h"
#include "../gesture.h"

enum { CELL_W = PET_WIDTH*2, CELL_H = PET_HEIGHT*2 };
typedef struct {
    UINT width, height;
    BYTE *pixels;
} Sheet;

static IWICImagingFactory *wic;
static Sheet sheets[EFFECTS + 1];
static HDC canvas;
static HBITMAP bitmap;
static HGDIOBJ original;
static SIZE size;
static BYTE *screen_pixels;

static int sheet_rows(int id) {
    switch (id) {
        case CAT: case BEAR: return PET_TRACKING_ROWS;
        case SARDAAR: case ITTISAK: return PET_GREETING_ROWS;
        case NASSER: case HUSAM: case HOUFU: return PET_ROWS;
        case SKATE: case LEAP: case CHIBI: return 3;
        case EFFECTS: return PET_EFFECT_ROWS;
        default: return 1;
    }
}

static bool load_sheet(int id) {
    if (id < CAT || id > EFFECTS) return false;
    Sheet *sheet = &sheets[id];
    if (sheet->pixels) return true;
    HRSRC res = FindResourceW(NULL, MAKEINTRESOURCEW(id), RT_RCDATA);
    if (!res) return false;
    HGLOBAL resource = LoadResource(NULL, res);
    BYTE *data = resource ? LockResource(resource) : NULL;
    if (!data) return false;
    IWICStream *stream = NULL;
    IWICBitmapDecoder *decoder = NULL;
    IWICBitmapFrameDecode *frame = NULL;
    IWICBitmapSource *source = NULL;
    bool ok = false;
    if (FAILED(IWICImagingFactory_CreateStream(wic, &stream)) ||
        FAILED(IWICStream_InitializeFromMemory(stream, data, SizeofResource(NULL, res))) ||
        FAILED(IWICImagingFactory_CreateDecoderFromStream(wic, (IStream *)stream, NULL,
               WICDecodeMetadataCacheOnLoad, &decoder)) ||
        FAILED(IWICBitmapDecoder_GetFrame(decoder, 0, &frame)) ||
        FAILED(WICConvertBitmapSource(&GUID_WICPixelFormat32bppPBGRA, (IWICBitmapSource *)frame, &source)) ||
        FAILED(IWICBitmapSource_GetSize(source, &sheet->width, &sheet->height))) goto cleanup;
    if (sheet->width != CELL_W * (id == BED ? 1u : PET_COLS) ||
        sheet->height != (UINT)(CELL_H * sheet_rows(id))) goto cleanup;
    UINT stride = sheet->width * 4, bytes = stride * sheet->height;
    sheet->pixels = malloc(bytes);
    if (!sheet->pixels) goto cleanup;
    ok = SUCCEEDED(IWICBitmapSource_CopyPixels(source, NULL, stride, bytes, sheet->pixels));
    if (!ok) { free(sheet->pixels); sheet->pixels = NULL; }
cleanup:
    if (source) IWICBitmapSource_Release(source);
    if (frame) IWICBitmapFrameDecode_Release(frame);
    if (decoder) IWICBitmapDecoder_Release(decoder);
    if (stream) IWICStream_Release(stream);
    return ok;
}

static void free_sheets(void) {
    for (int i = CAT; i <= EFFECTS; ++i) {
        free(sheets[i].pixels);
        sheets[i] = (Sheet){0};
    }
}

static void free_canvas(void) {
    if (canvas && original) SelectObject(canvas, original);
    if (bitmap) DeleteObject(bitmap);
    if (canvas) DeleteDC(canvas);
    original = NULL;
    canvas = NULL;
    bitmap = NULL;
    screen_pixels = NULL;
}

static bool make_canvas(double scale) {
    free_canvas();
    size.cx = (int)round(scale * PET_WIDTH);
    size.cy = (int)round(scale * PET_HEIGHT);
    BITMAPINFO info = {0};
    info.bmiHeader.biSize = sizeof(BITMAPINFOHEADER);
    info.bmiHeader.biWidth = size.cx;
    info.bmiHeader.biHeight = -size.cy;
    info.bmiHeader.biPlanes = 1;
    info.bmiHeader.biBitCount = 32;
    canvas = CreateCompatibleDC(NULL);
    if (!canvas) return false;
    bitmap = CreateDIBSection(canvas, &info, DIB_RGB_COLORS, (void **)&screen_pixels, NULL, 0);
    if (!bitmap) return false;
    original = SelectObject(canvas, bitmap);
    return original != NULL;
}

// Bilinear sampling inside a single cell, then source-over for layered props.
static bool draw_cell(int id, int row, int col, bool left) {
    if (!load_sheet(id) || row < 0 || row >= sheet_rows(id) ||
        col < 0 || col >= (id == BED ? 1 : PET_COLS)) return false;
    Sheet image = sheets[id];
    int stride = (int)image.width * 4;
    const BYTE *cell = image.pixels + row*CELL_H*stride + col*CELL_W*4;
    for (int y = 0; y < size.cy; ++y) {
        int sy = ((2*y+1)*CELL_H*128)/size.cy - 128;
        int y0 = sy >> 8, fy = sy & 255;
        for (int x = 0; x < size.cx; ++x) {
            int sx = ((2*x+1)*CELL_W*128)/size.cx - 128;
            int x0 = sx >> 8, fx = sx & 255;
            const BYTE *a = cell + y0*stride + x0*4;
            const BYTE *b = a + (x0+1 < CELL_W ? 4 : 0);
            int below = y0+1 < CELL_H ? stride : 0;
            BYTE *out = screen_pixels + (y*size.cx + (left ? size.cx-1-x : x))*4;
            int inverse = 0;
            for (int k = 3; k >= 0; --k) {
                int u = a[k]*(256-fx) + b[k]*fx;
                int v = a[below+k]*(256-fx) + b[below+k]*fx;
                int pixel = (u*(256-fy) + v*fy + 32768) >> 16;
                if (k == 3) inverse = 255 - pixel;
                out[k] = (BYTE)(pixel + (out[k]*inverse + 127)/255);
            }
        }
    }
    return true;
}

static bool present(HWND window, int sheet, PetFrame pose, int effect) {
    memset(screen_pixels, 0, (size_t)size.cx * size.cy * 4);
    if (pose.bed && !draw_cell(BED, 0, 0, pose.left)) return false;
    if (!draw_cell(sheet, pose.row, pose.col, pose.left)) return false;
    if (pose.desk && sheet_rows(sheet) < PET_WORK_ROWS && !draw_cell(DESK, 0, pose.col, pose.left)) return false;
    if (effect >= 0 && !draw_cell(EFFECTS, effect / PET_COLS, effect % PET_COLS, false)) return false;
    POINT dst = {(LONG)round(pose.x), (LONG)round(pose.y)}, origin = {0};
    BLENDFUNCTION alpha = {AC_SRC_OVER, 0, 255, AC_SRC_ALPHA};
    return UpdateLayeredWindow(window, NULL, &dst, &size, canvas, &origin, 0, &alpha, ULW_ALPHA) != 0;
}

#endif
