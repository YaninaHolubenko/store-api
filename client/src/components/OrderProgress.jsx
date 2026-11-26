import React from "react";
import styles from "./OrderProgress.module.css";

const STEPS = ["paid", "shipped", "delivered"];

const OrderProgress = ({ status }) => {
  const currentStepIndex = STEPS.indexOf(status);

  if (status === "cancelled") {
    return <div className={styles.progress}>This order was cancelled.</div>;
  }

  return (
    <div className={styles.progress}>
      <ol className={styles.steps}>
        {STEPS.map((step, index) => {
          const isDone = index <= currentStepIndex;
          return (
            <li key={step} className={isDone ? styles.stepDone : styles.step}>
              <span className={styles.circle}>{isDone ? "✓" : index + 1}</span>
              <span className={styles.label}>{step}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default OrderProgress;
