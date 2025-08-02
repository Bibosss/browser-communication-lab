import { useRef, useEffect } from 'react';

const TaskTwo = () => {
  const iframeRef = useRef(null);

  const sendMessageToIframe = () => {
    if (iframeRef.current) {
      iframeRef.current.contentWindow.postMessage(
        {
          type: 'parentResponse',
          payload: 'Manual message from parent',
        },
        '*'
      );
    }
  };

  useEffect(() => {
    const handleMessage = event => {
      if (event.data.type === 'sayHello') {
        console.log(`📩 Received from iframe:`, event.data.payload);

        iframeRef.current.contentWindow.postMessage(
          {
            type: 'parentResponse',
            payload: 'Again message from parent',
          },
          '*'
        );
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return (
    <div style={{ padding: '20px' }}>
      <h1>Parent Component</h1>
      <button onClick={sendMessageToIframe}>Send message to iframe</button>
      <iframe
        src="/IframeContent.html"
        ref={iframeRef}
        title="Child iframe"
        style={{
          width: '100%',
          height: '200px',
          marginTop: '20px',
          border: '1px solid #ccc',
        }}
      ></iframe>
    </div>
  );
};

export default TaskTwo;
