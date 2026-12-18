interface SectionHeadingProps {
  title: string;
  highlight: string;
}

export default function SectionHeading({ title, highlight }: SectionHeadingProps) {
  return (
    <h2 className="section-heading">
      {title} <em>{highlight}</em>
    </h2>
  );
}
