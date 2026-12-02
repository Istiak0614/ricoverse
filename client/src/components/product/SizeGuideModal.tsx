// client/src/components/product/SizeGuideModal.tsx
import { Modal } from '@/components/ui/Modal';

const clothing = [
  ['XS', '32', '26', '34'],
  ['S', '34', '28', '36'],
  ['M', '36', '30', '38'],
  ['L', '38', '32', '40'],
  ['XL', '40', '34', '42'],
  ['XXL', '42', '36', '44'],
];

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function SizeGuideModal({ open, onClose }: SizeGuideModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Size guide"
      description="Body measurements in inches. Between sizes? Choose the larger one for a relaxed fit."
    >
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Clothing sizes in inches</caption>
        <thead className="font-mono text-eyebrow text-muted uppercase">
          <tr>
            <th scope="col" className="py-2">
              Size
            </th>
            <th scope="col">Chest</th>
            <th scope="col">Waist</th>
            <th scope="col">Hip</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {clothing.map(([size, chest, waist, hip]) => (
            <tr key={size}>
              <th scope="row" className="py-2.5 font-medium">
                {size}
              </th>
              <td>{chest}</td>
              <td>{waist}</td>
              <td>{hip}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-xs text-muted">Shoes use EU sizes (39–43). Kids sizes are by age.</p>
    </Modal>
  );
}
