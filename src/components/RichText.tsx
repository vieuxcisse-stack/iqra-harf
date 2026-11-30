const ARABIC_RUN = /([\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+(?:[ \u00A0][\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+)*)/;

/** Prose with Arabic words isolated, so they keep their order inside French or English sentences. */
export function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(ARABIC_RUN).map((part, i) =>
        i % 2 ? (
          <bdi key={i} lang="ar" className="ar-inline" translate="no">
            {part}
          </bdi>
        ) : (
          part
        ),
      )}
    </>
  );
}
