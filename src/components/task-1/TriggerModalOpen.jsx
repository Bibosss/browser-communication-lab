import { emitter } from '../../hooks/emitter';

const TriggerModalOpen = () => {
  const openModal = () => {
    emitter.emit(
      'modal:open',
      <div>
        <h2>Hello from Modal!</h2>
        <p>This content was passed via emitter.</p>
      </div>
    );
  };

  return <button onClick={openModal}>Open modal</button>;
};

export default TriggerModalOpen;
