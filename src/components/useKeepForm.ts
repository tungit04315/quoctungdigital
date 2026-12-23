"use client";

import { startTransition, useActionState, useCallback, useEffect, useRef, type FormEvent } from "react";
import { toast } from "./toast/toast-store";

/**
 * Giống `useActionState` nhưng KHÔNG để React 19 tự xóa các ô nhập sau khi server action chạy xong.
 *
 * Mặc định, `<form action={fn}>` bị reset toàn bộ về giá trị ban đầu khi action kết thúc, kể cả khi
 * action trả về lỗi validate: người dùng sẽ mất hết nội dung đã gõ (địa chỉ giao hàng, nội dung liên hệ...).
 * Hook này gửi form qua `onSubmit` nên dữ liệu được giữ lại khi có lỗi.
 *
 * - `resetOnSuccess`: xóa form khi action trả về `ok: true` (dùng cho form "thêm mới").
 * - `successMessage`: nội dung popup khi action thành công mà không tự trả `message`.
 *
 * Mọi kết quả của action đều hiện thành popup: thành công (xanh) theo `message`, thất bại (đỏ) theo `error`,
 * hoặc nhắc kiểm tra các ô lỗi khi chỉ có `fieldErrors`.
 */
export function useKeepForm<S extends { ok?: boolean }>(
  action: (prev: S, formData: FormData) => Promise<S>,
  initial: S,
  options: { resetOnSuccess?: boolean; extend?: (fd: FormData) => void; successMessage?: string } = {},
) {
  // Ép kiểu vì TypeScript không thu gọn được Awaited<S> với S generic; S luôn là kiểu thuần (không phải Promise).
  const [state, dispatch, pending] = useActionState(
    action as (prev: Awaited<S>, formData: FormData) => Promise<S>,
    initial as Awaited<S>,
  );
  const formRef = useRef<HTMLFormElement | null>(null);
  // `extend` cho phép bổ sung dữ liệu không nằm trong ô nhập (ví dụ tệp ảnh đang giữ trong state) vào FormData trước khi gửi.
  const extendRef = useRef(options.extend);
  useEffect(() => { extendRef.current = options.extend; });

  const onSubmit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      formRef.current = e.currentTarget;
      const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLElement | null;
      const formData = new FormData(e.currentTarget, submitter);
      extendRef.current?.(formData);
      startTransition(() => dispatch(formData));
    },
    [dispatch],
  );

  // Popup kết quả: bỏ qua trạng thái ban đầu; mỗi lần action trả về một đối tượng mới là một kết quả mới.
  const first = useRef<unknown>(initial);
  const successMessage = options.successMessage;
  useEffect(() => {
    if (state === first.current) return;
    const s = state as { ok?: boolean; error?: string; message?: string; fieldErrors?: Record<string, string> };
    if (s.error) toast.error(s.error);
    else if (s.fieldErrors && Object.keys(s.fieldErrors).length) toast.error("Vui lòng kiểm tra lại các thông tin được đánh dấu đỏ.");
    else if (s.ok) toast.success(s.message || successMessage || "Thao tác thành công.");
  }, [state, successMessage]);

  const reset = options.resetOnSuccess ?? false;
  useEffect(() => {
    if (reset && state.ok) formRef.current?.reset();
  }, [reset, state]);

  return [state, onSubmit, pending] as const;
}
