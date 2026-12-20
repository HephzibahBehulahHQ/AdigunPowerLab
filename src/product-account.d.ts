export function mountProductAccount(
  accountButton: HTMLButtonElement | null,
): void;

export function currentAccountIdentity(): Readonly<{
  id: string;
  nonce: string;
}> | null;
