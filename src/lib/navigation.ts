import type { Href } from "expo-router";

interface SafeBackRouter {
  canGoBack?: () => boolean;
  back: () => void;
  replace: (href: Href) => void;
}

/**
 * Quay lại màn hình trước đó một cách an toàn.
 * Tránh cảnh báo `The action 'GO_BACK' was not handled by any navigator` khi người dùng
 * mở trực tiếp URL trên Web, F5 trang, hoặc đến từ `router.replace()`.
 */
export function safeGoBack(router: SafeBackRouter, fallbackHref: Href): void {
  if (typeof router.canGoBack === "function" && router.canGoBack()) {
    router.back();
    return;
  }
  router.replace(fallbackHref);
}
