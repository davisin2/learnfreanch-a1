const KIND_LABELS = {
  sms: 'SMS',
  email: 'E-mail',
  note: 'Note',
  ad: 'Annonce',
  sign: 'Panneau',
  text: 'Document',
}

export default function DocumentCard({ document: doc }) {
  return (
    <figure className={`doc doc-${doc.kind}`}>
      <figcaption className="doc-kind">{KIND_LABELS[doc.kind] ?? 'Document'}</figcaption>
      {(doc.from || doc.to || doc.subject) && (
        <dl className="doc-meta">
          {doc.from && (
            <>
              <dt>De :</dt>
              <dd>{doc.from}</dd>
            </>
          )}
          {doc.to && (
            <>
              <dt>À :</dt>
              <dd>{doc.to}</dd>
            </>
          )}
          {doc.subject && (
            <>
              <dt>Objet :</dt>
              <dd>{doc.subject}</dd>
            </>
          )}
        </dl>
      )}
      {doc.title && <p className="doc-title">{doc.title}</p>}
      <p className="doc-body">{doc.body}</p>
    </figure>
  )
}
