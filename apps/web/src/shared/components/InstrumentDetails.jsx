import { useCallback, useRef, useState } from 'react';
import { Button, Chip, Modal, Typography } from '@heroui/react';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function displayPrice(price) {
  return price == null ? 'Unavailable' : usd.format(price);
}

export function useInstrumentDetails() {
  const [selection, setSelection] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const regionRef = useRef(null);
  const triggerRef = useRef(null);
  const modalRef = useRef(null);

  const dialogRef = useCallback((dialog) => {
    modalRef.current = dialog;
    if (!dialog) {
      // Let React Aria finish restoring focus and synchronizing the grid's active row.
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (modalRef.current) return;
        const trigger = triggerRef.current;
        const target = trigger?.isConnected ? trigger : regionRef.current;
        target?.focus({ preventScroll: true });
      }));
    }
  }, []);

  function openDetails(instrument, members, trigger) {
    trigger.focus({ preventScroll: true });
    triggerRef.current = trigger;
    setSelection({ instrument, members });
    setIsOpen(true);
  }

  return { regionRef, openDetails, dialogProps: { selection, isOpen, dialogRef, onOpenChange: setIsOpen } };
}

export function InstrumentDetailsButton({ instrument, members, openDetails }) {
  return (
    <Button
      aria-haspopup="dialog"
      aria-label={`View details for ${instrument.symbol}`}
      className="instrument-details-action"
      size="sm"
      variant="tertiary"
      onPress={(event) => openDetails(instrument, members, event.target)}
    >
      View details
    </Button>
  );
}

export function InstrumentDetails({ selection, isOpen, dialogRef, onOpenChange }) {
  if (!selection) return null;
  const { instrument, members } = selection;
  const description = instrument.description?.trim() || 'No description available';

  return (
    <Modal.Backdrop className="instrument-details-backdrop" variant="opaque" isOpen={isOpen} onOpenChange={onOpenChange}>
      <Modal.Container className="instrument-details-container" placement="center" scroll="inside" size="md">
        <Modal.Dialog ref={dialogRef} className="instrument-details-dialog">
          <Modal.CloseTrigger aria-label="Dismiss instrument details" />
          <Modal.Header className="instrument-details-header" tabIndex={0}>
            <Modal.Heading>
              {instrument.symbol}
              {instrument.name && <span>{instrument.name}</span>}
            </Modal.Heading>
            <Chip color="accent" variant="soft" size="sm">{instrument.market}</Chip>
          </Modal.Header>
          <Modal.Body className="instrument-details-body" role="region" aria-label="Instrument information" tabIndex={0}>
            <p className="demo-price-label">Demo prices</p>
            <dl className="instrument-details-fields">
              <div><dt>Price (USD)</dt><dd>{displayPrice(instrument.simulated_price_usd)}</dd></div>
              <div><dt>Target (USD)</dt><dd>{displayPrice(instrument.simulated_target_usd)}</dd></div>
              <div><dt>Members</dt><dd>{members}</dd></div>
            </dl>
            <Typography.Heading level={3}>Description</Typography.Heading>
            <Typography.Paragraph>{description}</Typography.Paragraph>
          </Modal.Body>
          <Modal.Footer className="instrument-details-footer">
            <Button autoFocus slot="close">Close</Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
