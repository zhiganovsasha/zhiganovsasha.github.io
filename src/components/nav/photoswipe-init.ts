// Shared PhotoSwipe initialization (DESIGN.md §11, item 5): the only place
// where PhotoSwipeLightbox is constructed on the site. Binds each gallery
// once (data-pswp-bound attribute), applies the standard lightbox chrome
// (bgOpacity 0.96, focus-safe padding, returnFocus) and lets each page
// register its own UI bar through the registerUI callback, which runs when
// the lightbox fires uiRegister.
import PhotoSwipeLightbox from '../../vendor/photoswipe/photoswipe-lightbox.esm.js';
import PhotoSwipe from '../../vendor/photoswipe/photoswipe.esm.js';

interface BarPadding {
  /** viewport padding below the image on screens under 640px */
  mobile: number;
  /** viewport padding below the image on wider screens */
  desktop: number;
}

interface PhotoSwipeGalleryOptions {
  /** selector of the lightbox trigger links inside the gallery */
  children: string;
  /**
   * Room below the image for a page-owned UI bar. Defaults to 80px on both
   * breakpoints; the caption bar on art/shum and the photo bar in
   * PhotoGallery pass their own values.
   */
  bottomPadding?: BarPadding;
  /** registers custom UI elements; runs on the lightbox uiRegister event */
  registerUI?: (lightbox: any) => void;
}

export function initPhotoSwipeGallery(
  gallery: HTMLElement,
  options: PhotoSwipeGalleryOptions
): any | null {
  if (gallery.hasAttribute('data-pswp-bound')) return null;
  gallery.setAttribute('data-pswp-bound', 'true');

  const bottom = options.bottomPadding ?? { mobile: 80, desktop: 80 };
  const lightbox = new PhotoSwipeLightbox({
    gallery,
    children: options.children,
    pswpModule: PhotoSwipe,
    bgOpacity: 0.96,
    paddingFn: (viewportSize: { x: number; y: number }) => ({
      top: viewportSize.x < 640 ? 56 : 64,
      bottom: viewportSize.x < 640 ? bottom.mobile : bottom.desktop,
      left: viewportSize.x < 640 ? 12 : 40,
      right: viewportSize.x < 640 ? 12 : 40,
    }),
    returnFocus: true,
  });

  if (options.registerUI) {
    lightbox.on('uiRegister', () => {
      options.registerUI(lightbox);
    });
  }

  lightbox.init();
  return lightbox;
}
