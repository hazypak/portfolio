/** Keeps words such as "open-weight" and "e-commerce" on one line. */
export const unbroken = (text: string) =>
  text.split(/(\w+-\w+)/).map((part, i) =>
    i % 2 ? (
      <span className="nowrap" key={i}>
        {part}
      </span>
    ) : (
      part
    ),
  );
