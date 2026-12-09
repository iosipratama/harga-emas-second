import styles from "./Section.module.css";

type Props = {
  children: React.ReactNode;
  /** Space between children. */
  gap?: "sm" | "md" | "lg";
  /** "intro": top of the page. "flush": follows another section. "end": the link block before the footer. */
  spacing?: "intro" | "flush" | "end";
  id?: string;
};

/** Padded page block with vertical spacing between its children. */
export function Section({ children, gap = "lg", spacing = "intro", id }: Props) {
  return (
    <section id={id} className={`${styles.section} ${styles[spacing]} ${styles[`gap-${gap}`]}`}>
      {children}
    </section>
  );
}
