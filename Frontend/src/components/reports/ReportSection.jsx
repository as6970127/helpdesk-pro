function ReportSection({ children, className = "" }) {
  return <section className={`grid gap-6 ${className}`}>{children}</section>;
}

export default ReportSection;
