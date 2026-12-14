function Loading({ message = 'Loading...' }) {
  return (
    <div className="state-box" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <p className="state-description">{message}</p>
    </div>
  );
}

export default Loading;
