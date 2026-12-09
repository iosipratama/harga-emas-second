import styles from "./PageIntro.module.css";

type Props = {
  title: string;
  lead?: React.ReactNode;
  /** Shown above the title, e.g. the update badge. */
  eyebrow?: React.ReactNode;
};

export function PageIntro({ title, lead, eyebrow }: Props) {
  return (
    <div className={styles.intro}>
      {eyebrow}
      <h1>{title}</h1>
      {lead && <p className={styles.lead}>{lead}</p>}
    </div>
  );
}
