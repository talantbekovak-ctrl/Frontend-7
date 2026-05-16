 let socket;
        let isConnected = false;

        function showStatus(message, type = 'success') {
            const statusEl = document.getElementById('status');
            statusEl.textContent = message;
            statusEl.className = `status ${type}`;
            setTimeout(() => {
                statusEl.className = 'status';
            }, 5000);
        }

        function connect() {
            const userId = document.getElementById('userId').value.trim();
            
            if (!userId) {
                showStatus('Please enter your User ID', 'error');
                return;
            }

            socket = io('http://localhost:5000');

            socket.on('connect', () => {
                socket.emit('join', userId);
                isConnected = true;
                document.getElementById('sendBtn').disabled = false;
                showStatus(`✓ Connected as: ${userId}`, 'success');
            });

            socket.on('new_message', (msg) => {
                const messagesDiv = document.getElementById('messages');
                const messageEl = document.createElement('div');
                messageEl.className = 'message';
                messageEl.innerHTML = `
                    <strong>${msg.sender}:</strong> ${msg.text}
                    <br><small style="color: #999;">${new Date(msg.createdAt).toLocaleTimeString()}</small>
                `;
                messagesDiv.appendChild(messageEl);
                messagesDiv.scrollTop = messagesDiv.scrollHeight;
            });

            socket.on('error', (data) => {
                showStatus(`Error: ${data.message}`, 'error');
            });

            socket.on('disconnect', () => {
                isConnected = false;
                document.getElementById('sendBtn').disabled = true;
                showStatus('Disconnected from server', 'error');
            });
        }

        function send() {
            if (!isConnected) {
                showStatus('Not connected to server', 'error');
                return;
            }

            const recId = document.getElementById('recId').value.trim();
            const text = document.getElementById('text').value.trim();
            const userId = document.getElementById('userId').value.trim();

            if (!recId || !text) {
                showStatus('Please fill in all fields', 'error');
                return;
            }

            const data = {
                senderId: userId,
                receiverId: recId,
                text: text
            };

            socket.emit('send_message', data);
            document.getElementById('text').value = '';
            showStatus('Message sent', 'success');
        }