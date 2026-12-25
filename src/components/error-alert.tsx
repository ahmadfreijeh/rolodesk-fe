type ErrorAlertProps = {
  message: string;
  /** Shown for server errors, so the user can report it. */
  requestId?: string;
};

export function ErrorAlert({ message, requestId }: ErrorAlertProps) {
  return (
    <div
      role="alert"
      className="rounded-md border border-danger-border bg-danger-subtle px-3 py-2 text-danger"
    >
      <p>{message}</p>
      {requestId && (
        <p className="mt-1 font-mono text-xs break-all text-muted-foreground">
          {requestId}
        </p>
      )}
    </div>
  );
}
