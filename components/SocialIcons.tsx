'use client';

import React from 'react';
import styled from 'styled-components';
import { FaFacebook, FaInstagram, FaLinkedin, FaWhatsapp, FaTiktok, FaYoutube } from 'react-icons/fa';

interface SocialIconsProps {
  layout?: 'horizontal' | 'vertical';
}

const SocialIcons = ({ layout = 'horizontal' }: SocialIconsProps) => {
  return (
    <StyledWrapper>
      <ul className={`example-2 ${layout === 'vertical' ? 'vertical-layout' : ''}`}>
        <li className="icon-content">
          <a href="https://www.facebook.com/share/1KAVAXXNsL/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" data-social="facebook">
            <div className="filled" />
            <FaFacebook />
          </a>
          <div className="tooltip">Facebook</div>
        </li>
        <li className="icon-content">
          <a href="https://www.instagram.com/next.academy1?igsh=MWlicTJzcHJ2OGducQ==" target="_blank" rel="noopener noreferrer" aria-label="Instagram" data-social="instagram">
            <div className="filled" />
            <FaInstagram />
          </a>
          <div className="tooltip">Instagram</div>
        </li>
        <li className="icon-content">
          <a href="https://www.tiktok.com/@next.academyed1" target="_blank" rel="noopener noreferrer" aria-label="TikTok" data-social="tiktok">
            <div className="filled" />
            <FaTiktok />
          </a>
          <div className="tooltip">TikTok</div>
        </li>
        <li className="icon-content">
          <a href="https://youtube.com/@nextacademyedu?si=yHfJk3A7GTvAC8e7" target="_blank" rel="noopener noreferrer" aria-label="YouTube" data-social="youtube">
            <div className="filled" />
            <FaYoutube />
          </a>
          <div className="tooltip">YouTube</div>
        </li>
        <li className="icon-content">
          <a href="https://www.linkedin.com/company/nextacademyedu/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" data-social="linkedin">
            <div className="filled" />
            <FaLinkedin />
          </a>
          <div className="tooltip">LinkedIn</div>
        </li>
        <li className="icon-content">
          <a href="https://wa.me/201505822735" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" data-social="whatsapp">
            <div className="filled" />
            <FaWhatsapp />
          </a>
          <div className="tooltip">WhatsApp</div>
        </li>
      </ul>
    </StyledWrapper>
  );
}

const StyledWrapper = styled.div`
  ul {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .example-2 {
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    gap: 1rem;
  }
  
  .example-2.vertical-layout {
    flex-direction: column;
    gap: 0.75rem;
  }
  
  @media (max-width: 640px) {
    .example-2 {
      flex-direction: row;
      gap: 0.5rem;
    }
    
    .example-2.vertical-layout {
      flex-direction: row;
      gap: 0.5rem;
    }
  }
  
  .example-2 .icon-content {
    position: relative;
  }
  
  .example-2 .icon-content .tooltip {
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%) translateY(200%);
    color: #fff;
    padding: 6px 10px;
    border-radius: 5px;
    opacity: 0;
    visibility: hidden;
    font-size: 14px;
    transition: all 0.3s ease;
    white-space: nowrap;
  }
  
  .example-2.vertical-layout .icon-content .tooltip {
    top: 50%;
    left: 100%;
    transform: translateY(-50%) translateX(200%);
  }
  
  .example-2 .icon-content:hover .tooltip {
    opacity: 1;
    visibility: visible;
    transform: translateX(-50%) translateY(10px);
  }
  
  .example-2.vertical-layout .icon-content:hover .tooltip {
    transform: translateY(-50%) translateX(10px);
  }
  
  .example-2 .icon-content a {
    position: relative;
    overflow: hidden;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    color: #4d4d4d;
    background-color: #fff;
    transition: all 0.3s ease-in-out;
    text-decoration: none;
  }
  
  .example-2 .icon-content a:hover {
    box-shadow: 3px 2px 45px 0px rgb(0 0 0 / 12%);
    color: white;
  }
  
  .example-2 .icon-content a svg {
    position: relative;
    z-index: 1;
    width: 18px;
    height: 18px;
  }
  
  .example-2 .icon-content a .filled {
    position: absolute;
    top: auto;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 0;
    background-color: #000;
    transition: all 0.3s ease-in-out;
  }
  
  .example-2 .icon-content a:hover .filled {
    height: 100%;
  }

  .example-2 .icon-content a[data-social="facebook"] .filled,
  .example-2 .icon-content a[data-social="facebook"] ~ .tooltip {
    background-color: #1877f2;
  }

  .example-2 .icon-content a[data-social="instagram"] .filled,
  .example-2 .icon-content a[data-social="instagram"] ~ .tooltip {
    background: linear-gradient(45deg, #405de6, #5b51db, #b33ab4, #c135b4, #e1306c, #fd1f1f);
  }

  .example-2 .icon-content a[data-social="linkedin"] .filled,
  .example-2 .icon-content a[data-social="linkedin"] ~ .tooltip {
    background-color: #0274b3;
  }

  .example-2 .icon-content a[data-social="whatsapp"] .filled,
  .example-2 .icon-content a[data-social="whatsapp"] ~ .tooltip {
    background-color: #25d366;
  }

  .example-2 .icon-content a[data-social="tiktok"] .filled,
  .example-2 .icon-content a[data-social="tiktok"] ~ .tooltip {
    background-color: #000000;
  }

  .example-2 .icon-content a[data-social="youtube"] .filled,
  .example-2 .icon-content a[data-social="youtube"] ~ .tooltip {
    background-color: #ff0000;
  }
`;

export default SocialIcons;