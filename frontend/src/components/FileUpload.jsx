import React, { useRef, useState } from 'react';
import {
  IconButton,
  Tooltip,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import {
  AttachFile as AttachFileIcon,
  Image as ImageIcon,
  Description as DescriptionIcon,
  Code as CodeIcon,
  TableChart as TableIcon
} from '@mui/icons-material';

const FileUpload = ({ onUpload }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const fileInputRef = useRef(null);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleFileSelect = (fileType) => {
    if (fileInputRef.current) {
      fileInputRef.current.accept = fileType;
      fileInputRef.current.click();
    }
    handleClose();
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      onUpload(file);
    }
  };

  return (
    <>
     
      <Tooltip title="Attach file">
        <span>
          <IconButton
            onClick={handleClick}
            sx={{ color: 'rgba(255,255,255,0.7)' }}
          >
            <AttachFileIcon />
          </IconButton>
        </span>
      </Tooltip>

      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        PaperProps={{
          sx: {
            bgcolor: '#1f2937',
            color: 'white',
            mt: 1
          }
        }}
      >
        <MenuItem onClick={() => handleFileSelect('image/*')}>
          <ListItemIcon><ImageIcon sx={{ color: '#10a37f' }} /></ListItemIcon>
          <ListItemText primary="Image" />
        </MenuItem>
        
        <MenuItem onClick={() => handleFileSelect('.pdf,.doc,.docx,.txt')}>
          <ListItemIcon><DescriptionIcon sx={{ color: '#3b82f6' }} /></ListItemIcon>
          <ListItemText primary="Document" />
        </MenuItem>
        
        <MenuItem onClick={() => handleFileSelect('.py,.js,.java,.cpp')}>
          <ListItemIcon><CodeIcon sx={{ color: '#f59e0b' }} /></ListItemIcon>
          <ListItemText primary="Code File" />
        </MenuItem>
        
        <MenuItem onClick={() => handleFileSelect('.csv,.xls,.xlsx')}>
          <ListItemIcon><TableIcon sx={{ color: '#ef4444' }} /></ListItemIcon>
          <ListItemText primary="Spreadsheet" />
        </MenuItem>
      </Menu>
    </>
  );
};

export default FileUpload;