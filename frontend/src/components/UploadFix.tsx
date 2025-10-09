import React from 'react';
import './UploadFix.css';

const UploadFix: React.FC = () => {
  return (
    <div className="upload-fix-container">
      <h2>Share Your Fix</h2>
      <form className="upload-fix-form">
        <input type="text" placeholder="Title of your fix" required />
        <textarea placeholder="Describe your solution..." required />
        <input type="text" placeholder="Your name" required />
        <button type="submit">Upload</button>
      </form>
    </div>
  );
};

export default UploadFix;
