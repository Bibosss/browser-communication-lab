import { useState } from 'react';
import { useEventEmitter } from '../../hooks/useEventEmitter';
import { emitter } from '../../hooks/emitter';

const TriggerModalExample = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState(null);

  useEventEmitter({
    'modal:open': payload => {
      setIsOpen(true), setContent(payload);
    },
    'modal:close': () => {
      setIsOpen(false), setContent(null);
    },
  });

  if (!isOpen) return null;

  return (
    <div className="overlay">
      <div className="modal">
        {content}
        <button onClick={() => emitter.emit('modal:close')}>Close</button>
      </div>
    </div>
  );
};

export default TriggerModalExample;
