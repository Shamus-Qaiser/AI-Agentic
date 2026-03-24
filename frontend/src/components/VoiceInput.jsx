import React, { useState } from 'react';
import {
  IconButton,
  Tooltip,
  CircularProgress,
  Box
} from '@mui/material';
import {
  Mic as MicIcon,
  MicOff as MicOffIcon
} from '@mui/icons-material';

const VoiceInput = ({ onTranscript }) => {
  const [isListening, setIsListening] = useState(false);
  const [loading, setLoading] = useState(false);

  const toggleListening = () => {
    if (!isListening) {
      startListening();
    } else {
      stopListening();
    }
  };

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Voice recognition not supported in this browser');
      return;
    }

    setLoading(true);
    setIsListening(true);

    // Web Speech API
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onTranscript(transcript);
      setLoading(false);
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setLoading(false);
      setIsListening(false);
    };

    recognition.onend = () => {
      setLoading(false);
      setIsListening(false);
    };

    recognition.start();
  };

  const stopListening = () => {
    setIsListening(false);
    setLoading(false);
  };

  return (
    <Box sx={{ display: 'inline-block' }}>
      <Tooltip title={isListening ? 'Stop listening' : 'Start voice input'}>
        <IconButton
          onClick={toggleListening}
          sx={{
            color: isListening ? '#10a37f' : 'rgba(255,255,255,0.7)',
            '&:hover': { color: '#10a37f' }
          }}
        >
          {loading ? (
            <CircularProgress size={24} />
          ) : isListening ? (
            <MicIcon />
          ) : (
            <MicOffIcon />
          )}
        </IconButton>
      </Tooltip>
    </Box>
  );
};

export default VoiceInput;