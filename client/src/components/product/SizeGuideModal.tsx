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

/** Age → height and chest in inches */
const kids = [
  ['2-3Y', '36–39', '21'],
  ['4-5Y', '40–44', '22'],
  ['6-7Y', '45–49', '24'],
  ['8-9Y', '50–54', '26'],
  ['10-11Y', '55–58', '28'],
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
      <p className="mt-4 text-xs text-muted">
        Trousers in numbers (28–36) are the waist in inches.
      </p>

      <h3 className="mt-8 font-mono text-eyebrow tracking-[0.14em] text-muted uppercase">Kids</h3>
      <table className="mt-2 w-full text-left text-sm">
        <caption className="sr-only">Kids sizes by age, in inches</caption>
        <thead className="font-mono text-eyebrow text-muted uppercase">
          <tr>
            <th scope="col" className="py-2">
              Age
            </th>
            <th scope="col">Height</th>
            <th scope="col">Chest</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {kids.map(([age, height, chest]) => (
            <tr key={age}>
              <th scope="row" className="py-2.5 font-medium">
                {age.replace('Y', ' yrs')}
              </th>
              <td>{height}</td>
              <td>{chest}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Modal>
  );
}
