
export default function BlocoFatorR({ fatorR }) {
  if (!fatorR?.utilizaFatorR) return null;
  return (
    <div className="mt-3 p-3 rounded-xl bg-blue-50 border border-blue-200 text-sm text-naf-blue">
      <p><strong>Anexo aplicado:</strong> {fatorR.anexoAplicado}</p>
      <p><strong>Fator R obtido:</strong> {fatorR.fatorRPerc.replace(".", ",")}</p>
    </div>
  );
}
