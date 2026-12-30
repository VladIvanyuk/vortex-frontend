import { afterEach, beforeEach, expect, jest, test } from "@jest/globals";
import { renderToStaticMarkup } from "react-dom/server";

type ButtonProps = { onClick: () => Promise<void>; disabled: boolean; children: string };

const mockButton = jest.fn<(props: ButtonProps) => null>(() => null);
const mockMutate = jest.fn<() => Promise<void>>();
const mockClear = jest.fn();
const mockReplace = jest.fn();
const mockError = jest.fn();
const mockMutation = { mutateAsync: mockMutate, isPending: false, isSuccess: false };

jest.mock("@/components/ui/button", () => ({
  Button: (props: ButtonProps) => mockButton(props),
}));
jest.mock("@tanstack/react-query", () => ({
  ...jest.requireActual<typeof import("@tanstack/react-query")>("@tanstack/react-query"),
  useMutation: () => mockMutation,
  useQueryClient: () => ({ clear: mockClear }),
}));
jest.mock("sonner", () => ({ toast: { error: (...args: unknown[]) => mockError(...args) } }));

const { LogoutButton } = jest.requireActual<typeof import("../components/logout-button")>(
  "../components/logout-button",
);

beforeEach(() => {
  jest.clearAllMocks();
  mockMutation.isPending = false;
  mockMutation.isSuccess = false;
  mockMutate.mockReset().mockResolvedValue(undefined);
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { location: { replace: mockReplace } },
  });
});

afterEach(() => {
  Reflect.deleteProperty(globalThis, "window");
});

function renderButton() {
  renderToStaticMarkup(<LogoutButton />);
  return mockButton.mock.calls[0][0];
}

test("после успешного выхода очищает кеш перед переходом на страницу входа", async () => {
  const { onClick, disabled } = renderButton();
  expect(disabled).toBe(false);

  const result = onClick();
  expect(mockClear).not.toHaveBeenCalled();
  expect(mockReplace).not.toHaveBeenCalled();
  await result;

  expect(mockMutate).toHaveBeenCalledTimes(1);
  expect(mockClear).toHaveBeenCalledTimes(1);
  expect(mockReplace).toHaveBeenCalledWith("/login");
  const [cleared] = mockClear.mock.invocationCallOrder;
  expect(cleared).toBeLessThan(mockReplace.mock.invocationCallOrder[0]);
  expect(mockError).not.toHaveBeenCalled();
});

test("при ошибке сохраняет кеш и страницу, сообщает о сбое и разрешает повтор", async () => {
  mockMutate.mockRejectedValueOnce(new Error("Нет соединения"));
  const { onClick } = renderButton();

  await onClick();

  expect(mockClear).not.toHaveBeenCalled();
  expect(mockReplace).not.toHaveBeenCalled();
  expect(mockError).toHaveBeenCalledWith("Не удалось выйти из аккаунта. Попробуйте ещё раз.");

  await onClick();
  expect(mockMutate).toHaveBeenCalledTimes(2);
  expect(mockReplace).toHaveBeenCalledWith("/login");
});

test.each(["isPending", "isSuccess"] as const)("блокирует кнопку при %s", (state) => {
  mockMutation[state] = true;

  expect(renderButton()).toMatchObject({ disabled: true, children: "Выходим…" });
});
