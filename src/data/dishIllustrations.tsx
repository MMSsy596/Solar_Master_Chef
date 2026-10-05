import React from 'react';
import { normalizeRecipeKey } from './dishMetadata';

export interface DishIllustrationProps {
  recipeId: string;
  className?: string;
  size?: number | string;
}

export const DishIllustration: React.FC<DishIllustrationProps> = ({
  recipeId,
  className = '',
  size = '100%',
}) => {
  const key = normalizeRecipeKey(recipeId);

  switch (key) {
    case 'thit-kho-trung':
      return (
        <svg viewBox="0 0 240 180" width={size} height={size} className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="porkPot" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#4A2810" />
              <stop offset="100%" stopColor="#241208" />
            </radialGradient>
            <linearGradient id="sauceGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#9C4410" />
              <stop offset="100%" stopColor="#5E2204" />
            </linearGradient>
            <linearGradient id="porkPiece" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C46830" />
              <stop offset="60%" stopColor="#8A3810" />
              <stop offset="100%" stopColor="#5C2004" />
            </linearGradient>
            <radialGradient id="eggYolk" cx="40%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#FFF2D6" />
              <stop offset="70%" stopColor="#E59E28" />
              <stop offset="100%" stopColor="#B36B08" />
            </radialGradient>
          </defs>
          {/* Pot base */}
          <ellipse cx="120" cy="115" rx="95" ry="50" fill="url(#porkPot)" stroke="#1A0D06" strokeWidth="6" />
          <ellipse cx="120" cy="108" rx="85" ry="40" fill="url(#sauceGlow)" />
          {/* Pork belly cubes */}
          <rect x="75" y="85" width="36" height="30" rx="6" fill="url(#porkPiece)" stroke="#4A1C06" strokeWidth="2" />
          <rect x="80" y="80" width="26" height="10" rx="3" fill="#E8C39E" />
          <rect x="125" y="80" width="38" height="32" rx="6" fill="url(#porkPiece)" stroke="#4A1C06" strokeWidth="2" />
          <rect x="130" y="76" width="28" height="10" rx="3" fill="#E8C39E" />
          <rect x="95" y="105" width="40" height="30" rx="6" fill="url(#porkPiece)" stroke="#4A1C06" strokeWidth="2" />
          {/* Whole Egg */}
          <ellipse cx="155" cy="110" rx="20" ry="25" fill="url(#eggYolk)" stroke="#8A4A0A" strokeWidth="2" />
          <ellipse cx="65" cy="115" rx="18" ry="22" fill="url(#eggYolk)" stroke="#8A4A0A" strokeWidth="2" />
          {/* Sliced Egg showing yolk */}
          <ellipse cx="118" cy="85" rx="18" ry="20" fill="#FFF8EB" stroke="#A86214" strokeWidth="2" />
          <circle cx="118" cy="85" r="10" fill="#E58512" />
          {/* Chili and scallions */}
          <path d="M100 95 Q115 90 130 98" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
          <circle cx="95" cy="100" r="3" fill="#16A34A" />
          <circle cx="140" cy="95" r="3" fill="#16A34A" />
          <circle cx="110" cy="120" r="3.5" fill="#16A34A" />
        </svg>
      );

    case 'ga-rang-gung':
      return (
        <svg viewBox="0 0 240 180" width={size} height={size} className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="panGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#374151" />
              <stop offset="100%" stopColor="#111827" />
            </radialGradient>
            <linearGradient id="chickenGolden" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="60%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
          </defs>
          {/* Pan & Handle */}
          <path d="M25 110 L5 90" stroke="#1F2937" strokeWidth="12" strokeLinecap="round" />
          <ellipse cx="130" cy="105" rx="90" ry="50" fill="url(#panGrad)" stroke="#111827" strokeWidth="6" />
          {/* Chicken Pieces */}
          <path d="M85 90 Q110 70 125 90 Q115 115 85 90 Z" fill="url(#chickenGolden)" stroke="#78350F" strokeWidth="2" />
          <path d="M120 85 Q150 75 160 100 Q135 120 120 85 Z" fill="url(#chickenGolden)" stroke="#78350F" strokeWidth="2" />
          <path d="M90 105 Q125 100 135 125 Q105 135 90 105 Z" fill="url(#chickenGolden)" stroke="#78350F" strokeWidth="2" />
          <path d="M140 105 Q165 95 175 115 Q155 130 140 105 Z" fill="url(#chickenGolden)" stroke="#78350F" strokeWidth="2" />
          {/* Ginger strips */}
          <line x1="100" y1="85" x2="115" y2="78" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" />
          <line x1="135" y1="95" x2="150" y2="90" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" />
          <line x1="110" y1="115" x2="128" y2="112" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" />
          <line x1="150" y1="118" x2="165" y2="125" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" />
          {/* Scallion curls */}
          <path d="M105 98 Q112 92 118 99" stroke="#22C55E" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M130 108 Q138 100 144 110" stroke="#22C55E" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'canh-chua-tom':
      return (
        <svg viewBox="0 0 240 180" width={size} height={size} className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="soupBowl" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </radialGradient>
            <linearGradient id="sourSoup" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#EA580C" />
            </linearGradient>
            <linearGradient id="shrimpColor" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF8A65" />
              <stop offset="100%" stopColor="#E64A19" />
            </linearGradient>
          </defs>
          {/* White porcelain bowl */}
          <ellipse cx="120" cy="115" rx="95" ry="52" fill="url(#soupBowl)" stroke="#CBD5E1" strokeWidth="4" />
          <ellipse cx="120" cy="108" rx="84" ry="42" fill="url(#sourSoup)" />
          {/* Shrimps (Curved pink) */}
          <path d="M95 95 C90 80, 115 75, 120 90 C125 105, 110 115, 100 105" fill="none" stroke="url(#shrimpColor)" strokeWidth="10" strokeLinecap="round" />
          <path d="M130 100 C125 85, 150 80, 155 95 C160 110, 145 120, 135 110" fill="none" stroke="url(#shrimpColor)" strokeWidth="10" strokeLinecap="round" />
          {/* Tomato Wedges */}
          <path d="M75 105 C70 95, 85 90, 95 100 Z" fill="#EF4444" stroke="#B91C1C" strokeWidth="1.5" />
          <path d="M145 88 C140 78, 160 78, 165 92 Z" fill="#EF4444" stroke="#B91C1C" strokeWidth="1.5" />
          {/* Okra & herbs */}
          <circle cx="108" cy="118" r="6" fill="#84CC16" stroke="#4D7C0F" strokeWidth="2" />
          <circle cx="132" cy="122" r="6" fill="#84CC16" stroke="#4D7C0F" strokeWidth="2" />
          <path d="M80 115 Q95 110 110 118" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M130 112 Q145 105 160 115" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'dau-phu-sot-ca':
      return (
        <svg viewBox="0 0 240 180" width={size} height={size} className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="plate" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
            <linearGradient id="tofuGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="70%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
            <linearGradient id="tomatoSauce" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#991B1B" />
            </linearGradient>
          </defs>
          {/* Ceramic Dish */}
          <ellipse cx="120" cy="110" rx="95" ry="50" fill="url(#plate)" stroke="#CBD5E1" strokeWidth="5" />
          <ellipse cx="120" cy="108" rx="78" ry="38" fill="url(#tomatoSauce)" opacity="0.85" />
          {/* Golden Tofu Cubes */}
          <rect x="70" y="85" width="30" height="26" rx="4" fill="url(#tofuGold)" stroke="#92400E" strokeWidth="2" />
          <rect x="110" y="80" width="32" height="28" rx="4" fill="url(#tofuGold)" stroke="#92400E" strokeWidth="2" />
          <rect x="150" y="86" width="30" height="26" rx="4" fill="url(#tofuGold)" stroke="#92400E" strokeWidth="2" />
          <rect x="90" y="105" width="32" height="26" rx="4" fill="url(#tofuGold)" stroke="#92400E" strokeWidth="2" />
          <rect x="130" y="104" width="30" height="26" rx="4" fill="url(#tofuGold)" stroke="#92400E" strokeWidth="2" />
          {/* Scallion sprinkles */}
          <circle cx="85" cy="98" r="3" fill="#22C55E" />
          <circle cx="125" cy="92" r="3" fill="#22C55E" />
          <circle cx="165" cy="100" r="3" fill="#22C55E" />
          <circle cx="105" cy="118" r="3" fill="#22C55E" />
          <circle cx="145" cy="115" r="3" fill="#22C55E" />
        </svg>
      );

    case 'rau-muong-xao-toi':
    case 'cai-ngot-xao-toi':
      return (
        <svg viewBox="0 0 240 180" width={size} height={size} className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="vegPlate" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#F1F5F9" />
            </linearGradient>
            <linearGradient id="greenGreens" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4ADE80" />
              <stop offset="60%" stopColor="#16A34A" />
              <stop offset="100%" stopColor="#14532D" />
            </linearGradient>
          </defs>
          <ellipse cx="120" cy="112" rx="92" ry="48" fill="url(#vegPlate)" stroke="#E2E8F0" strokeWidth="4" />
          {/* Vibrant greens bundle */}
          <path d="M60 110 Q90 85 130 90 Q170 85 185 110 Q145 135 60 110 Z" fill="url(#greenGreens)" />
          <path d="M70 100 Q110 80 145 88 Q180 92 175 105" stroke="#86EFAC" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M85 118 Q120 105 160 115" stroke="#86EFAC" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M75 108 Q120 95 165 102" stroke="#15803D" strokeWidth="4" fill="none" strokeLinecap="round" />
          {/* Golden garlic chips */}
          <ellipse cx="105" cy="98" rx="6" ry="4" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.5" />
          <ellipse cx="135" cy="92" rx="7" ry="5" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.5" />
          <ellipse cx="120" cy="110" rx="6" ry="4" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.5" />
          <ellipse cx="150" cy="106" rx="6" ry="4" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.5" />
          <ellipse cx="90" cy="110" rx="5" ry="4" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.5" />
        </svg>
      );

    case 'bo-xao-hanh-tay':
      return (
        <svg viewBox="0 0 240 180" width={size} height={size} className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="beefPlate" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
            <linearGradient id="beefSlice" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#991B1B" />
              <stop offset="70%" stopColor="#7F1D1D" />
              <stop offset="100%" stopColor="#450A0A" />
            </linearGradient>
          </defs>
          <ellipse cx="120" cy="110" rx="92" ry="48" fill="url(#beefPlate)" stroke="#CBD5E1" strokeWidth="4" />
          {/* Beef slices */}
          <path d="M75 105 Q95 90 120 95 Q105 115 75 105 Z" fill="url(#beefSlice)" stroke="#450A0A" strokeWidth="1.5" />
          <path d="M110 88 Q135 78 155 88 Q140 108 110 88 Z" fill="url(#beefSlice)" stroke="#450A0A" strokeWidth="1.5" />
          <path d="M90 115 Q125 105 145 118 Q120 130 90 115 Z" fill="url(#beefSlice)" stroke="#450A0A" strokeWidth="1.5" />
          <path d="M135 102 Q160 95 170 115 Q145 125 135 102 Z" fill="url(#beefSlice)" stroke="#450A0A" strokeWidth="1.5" />
          {/* Translucent Onion crescents */}
          <path d="M85 92 Q105 82 125 94" stroke="#F8FAFC" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.9" />
          <path d="M130 110 Q148 100 162 112" stroke="#F8FAFC" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.9" />
          <path d="M95 120 Q115 112 135 122" stroke="#F8FAFC" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.9" />
          {/* Celery/Scallion Greens */}
          <line x1="80" y1="102" x2="100" y2="100" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" />
          <line x1="125" y1="96" x2="145" y2="92" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" />
          <line x1="148" y1="116" x2="168" y2="120" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'canh-bi-do-thit-bam':
      return (
        <svg viewBox="0 0 240 180" width={size} height={size} className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="pumpkinSoup" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </radialGradient>
          </defs>
          <ellipse cx="120" cy="115" rx="90" ry="48" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="5" />
          <ellipse cx="120" cy="110" rx="80" ry="38" fill="url(#pumpkinSoup)" />
          {/* Golden Pumpkin chunks */}
          <rect x="80" y="95" width="28" height="22" rx="5" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
          <rect x="120" y="90" width="30" height="24" rx="5" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
          <rect x="100" y="112" width="28" height="20" rx="5" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
          <rect x="145" y="105" width="26" height="20" rx="5" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
          {/* Minced pork dots */}
          <circle cx="95" cy="105" r="4" fill="#B91C1C" />
          <circle cx="135" cy="102" r="4" fill="#B91C1C" />
          <circle cx="115" cy="120" r="4" fill="#B91C1C" />
          <circle cx="75" cy="112" r="3.5" fill="#B91C1C" />
          {/* Scallions */}
          <circle cx="110" cy="98" r="3" fill="#15803D" />
          <circle cx="140" cy="118" r="3" fill="#15803D" />
        </svg>
      );

    case 'canh-rau-ngot-thit-bam':
      return (
        <svg viewBox="0 0 240 180" width={size} height={size} className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="120" cy="115" rx="90" ry="48" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="5" />
          <ellipse cx="120" cy="110" rx="80" ry="38" fill="#047857" opacity="0.85" />
          {/* Deep green leaves */}
          <path d="M80 100 Q95 85 110 98 Q95 115 80 100 Z" fill="#065F46" />
          <path d="M120 95 Q138 80 150 96 Q135 112 120 95 Z" fill="#065F46" />
          <path d="M95 110 Q112 95 130 110 Q112 125 95 110 Z" fill="#065F46" />
          <path d="M135 105 Q152 92 165 108 Q148 122 135 105 Z" fill="#065F46" />
          {/* Minced pork bits */}
          <circle cx="90" cy="105" r="4" fill="#991B1B" />
          <circle cx="125" cy="102" r="4" fill="#991B1B" />
          <circle cx="140" cy="115" r="4" fill="#991B1B" />
          <circle cx="108" cy="118" r="3.5" fill="#991B1B" />
        </svg>
      );

    case 'pho-bo':
      return (
        <svg viewBox="0 0 240 180" width={size} height={size} className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="phoBroth" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#78350F" />
            </radialGradient>
          </defs>
          {/* Big Pho Bowl */}
          <ellipse cx="120" cy="115" rx="95" ry="52" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="6" />
          <ellipse cx="120" cy="108" rx="84" ry="42" fill="url(#phoBroth)" />
          {/* Rice noodles */}
          <path d="M70 110 Q95 90 120 112 Q145 92 170 110" stroke="#FFFBEB" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M75 118 Q100 102 125 120 Q150 105 165 118" stroke="#FFFBEB" strokeWidth="4" strokeLinecap="round" fill="none" />
          {/* Beef slices */}
          <ellipse cx="100" cy="98" rx="16" ry="10" fill="#991B1B" stroke="#7F1D1D" strokeWidth="1.5" />
          <ellipse cx="138" cy="95" rx="18" ry="11" fill="#7F1D1D" stroke="#5C1010" strokeWidth="1.5" />
          {/* Scallion rings & red chili */}
          <circle cx="118" cy="108" r="5" fill="#22C55E" />
          <circle cx="126" cy="118" r="4" fill="#22C55E" />
          <circle cx="95" cy="114" r="4" fill="#22C55E" />
          <circle cx="148" cy="110" r="4" fill="#22C55E" />
          <circle cx="118" cy="95" r="4" fill="#EF4444" stroke="#991B1B" strokeWidth="1" />
          {/* Steam lines */}
          <path d="M100 65 Q95 50 105 40" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
          <path d="M120 60 Q125 45 118 35" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
          <path d="M140 68 Q145 52 138 42" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
        </svg>
      );

    case 'tra-chanh-sa':
      return (
        <svg viewBox="0 0 240 180" width={size} height={size} className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="teaLiquid" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#84CC16" />
            </linearGradient>
          </defs>
          {/* Glass cup */}
          <path d="M90 40 L100 145 Q120 155 140 145 L150 40 Z" fill="url(#teaLiquid)" stroke="#94A3B8" strokeWidth="3" opacity="0.9" />
          {/* Lemongrass stalk */}
          <line x1="110" y1="140" x2="155" y2="25" stroke="#65A30D" strokeWidth="6" strokeLinecap="round" />
          {/* Lime slice on rim */}
          <circle cx="92" cy="42" r="18" fill="#84CC16" stroke="#4D7C0F" strokeWidth="2" />
          <circle cx="92" cy="42" r="14" fill="#BEF264" />
          <line x1="92" y1="28" x2="92" y2="56" stroke="#4D7C0F" strokeWidth="1.5" />
          <line x1="78" y1="42" x2="106" y2="42" stroke="#4D7C0F" strokeWidth="1.5" />
          {/* Ice cubes inside */}
          <rect x="110" y="80" width="18" height="18" rx="3" fill="#FFFFFF" opacity="0.6" stroke="#E2E8F0" />
          <rect x="115" y="105" width="20" height="20" rx="3" fill="#FFFFFF" opacity="0.6" stroke="#E2E8F0" />
        </svg>
      );

    case 'muc-xao-chua-ngot':
      return (
        <svg viewBox="0 0 240 180" width={size} height={size} className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="120" cy="115" rx="95" ry="48" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="4" />
          <ellipse cx="120" cy="112" rx="80" ry="38" fill="#FFFBEB" stroke="#FDE68A" strokeWidth="2" />
          {/* Squid rings/scored pieces */}
          <path d="M80 100 Q95 85 110 102 Q100 115 80 100 Z" fill="#FFF" stroke="#F59E0B" strokeWidth="2" />
          <line x1="88" y1="94" x2="98" y2="104" stroke="#F59E0B" strokeWidth="1" />
          <line x1="94" y1="90" x2="104" y2="100" stroke="#F59E0B" strokeWidth="1" />
          <path d="M130 95 Q145 80 160 98 Q150 112 130 95 Z" fill="#FFF" stroke="#F59E0B" strokeWidth="2" />
          <line x1="138" y1="90" x2="148" y2="100" stroke="#F59E0B" strokeWidth="1" />
          {/* Pineapple wedges */}
          <path d="M105 115 L125 105 L130 125 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.5" />
          <path d="M65 115 L80 110 L75 128 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.5" />
          {/* Tomato wedges */}
          <path d="M115 88 Q130 80 128 98 Z" fill="#EF4444" stroke="#B91C1C" strokeWidth="1.5" />
          <path d="M150 110 Q165 115 155 125 Z" fill="#EF4444" stroke="#B91C1C" strokeWidth="1.5" />
          {/* Celery sticks */}
          <rect x="90" y="118" width="22" height="6" rx="2" fill="#22C55E" />
          <rect x="135" y="116" width="20" height="5" rx="2" fill="#22C55E" transform="rotate(-15 135 116)" />
          {/* Sauce glaze & steam */}
          <ellipse cx="120" cy="112" rx="55" ry="24" fill="#F97316" opacity="0.15" />
          <path d="M110 65 Q115 50 108 40" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
          <path d="M130 62 Q135 48 128 38" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        </svg>
      );

    case 'suon-xao-chua-ngot':
      return (
        <svg viewBox="0 0 240 180" width={size} height={size} className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="120" cy="115" rx="95" ry="48" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="4" />
          <ellipse cx="120" cy="110" rx="78" ry="36" fill="#991B1B" opacity="0.2" />
          {/* Glazed rib pieces with bone dots */}
          <rect x="75" y="90" width="35" height="26" rx="6" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="2" />
          <circle cx="82" cy="98" r="4" fill="#FFF" stroke="#CBD5E1" strokeWidth="1" />
          <rect x="130" y="88" width="38" height="28" rx="6" fill="#991B1B" stroke="#7F1D1D" strokeWidth="2" />
          <circle cx="160" cy="98" r="4.5" fill="#FFF" stroke="#CBD5E1" strokeWidth="1" />
          <rect x="100" y="108" width="40" height="26" rx="6" fill="#DC2626" stroke="#991B1B" strokeWidth="2" />
          <circle cx="108" cy="120" r="4" fill="#FFF" stroke="#CBD5E1" strokeWidth="1" />
          {/* Sweet sour glossy glaze highlights */}
          <path d="M85 93 Q98 90 102 96" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
          <path d="M140 92 Q155 90 158 97" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
          <path d="M112 112 Q125 110 130 116" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
          {/* Sesame and scallion greens */}
          <circle cx="95" cy="102" r="1.5" fill="#FFF" />
          <circle cx="145" cy="105" r="1.5" fill="#FFF" />
          <circle cx="125" cy="120" r="1.5" fill="#FFF" />
          <circle cx="118" cy="96" r="3" fill="#16A34A" />
          <circle cx="90" cy="115" r="2.5" fill="#16A34A" />
          <circle cx="150" cy="118" r="3" fill="#16A34A" />
        </svg>
      );

    case 'canh-kho-qua-nhoi-thit':
      return (
        <svg viewBox="0 0 240 180" width={size} height={size} className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="120" cy="115" rx="90" ry="46" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="4" />
          <ellipse cx="120" cy="112" rx="76" ry="36" fill="#FEF08A" opacity="0.3" />
          {/* 3 Bitter melon rings */}
          {/* Ring 1 */}
          <ellipse cx="85" cy="110" rx="22" ry="18" fill="#15803D" stroke="#166534" strokeWidth="2.5" />
          <ellipse cx="85" cy="110" rx="14" ry="11" fill="#FED7AA" stroke="#EA580C" strokeWidth="1" />
          <circle cx="83" cy="108" r="2" fill="#18181B" />
          <circle cx="87" cy="112" r="1.5" fill="#18181B" />
          {/* Ring 2 */}
          <ellipse cx="145" cy="105" rx="24" ry="19" fill="#15803D" stroke="#166534" strokeWidth="2.5" />
          <ellipse cx="145" cy="105" rx="15" ry="12" fill="#FED7AA" stroke="#EA580C" strokeWidth="1" />
          <circle cx="143" cy="103" r="2" fill="#18181B" />
          <circle cx="148" cy="107" r="1.5" fill="#18181B" />
          {/* Ring 3 */}
          <ellipse cx="115" cy="122" rx="20" ry="16" fill="#15803D" stroke="#166534" strokeWidth="2.5" />
          <ellipse cx="115" cy="122" rx="13" ry="10" fill="#FED7AA" stroke="#EA580C" strokeWidth="1" />
          <circle cx="114" cy="121" r="1.5" fill="#18181B" />
          {/* Scallion rings floating */}
          <ellipse cx="110" cy="98" rx="5" ry="3" fill="none" stroke="#22C55E" strokeWidth="2" />
          <ellipse cx="160" cy="122" rx="6" ry="3.5" fill="none" stroke="#22C55E" strokeWidth="2" />
        </svg>
      );

    case 'bo-cuon-la-lot':
      return (
        <svg viewBox="0 0 240 180" width={size} height={size} className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Dark slate serving board */}
          <rect x="35" y="70" width="170" height="90" rx="10" fill="#1E293B" stroke="#334155" strokeWidth="3" />
          {/* Rolls */}
          <rect x="55" y="85" width="60" height="18" rx="8" fill="#14532D" stroke="#052E16" strokeWidth="2" />
          <path d="M65 94 L105 94" stroke="#166534" strokeWidth="2" strokeDasharray="3 3" />
          <rect x="125" y="85" width="60" height="18" rx="8" fill="#14532D" stroke="#052E16" strokeWidth="2" />
          <path d="M135 94 L175 94" stroke="#166534" strokeWidth="2" strokeDasharray="3 3" />
          <rect x="60" y="112" width="60" height="18" rx="8" fill="#15803D" stroke="#14532D" strokeWidth="2" />
          <path d="M70 121 L110 121" stroke="#166534" strokeWidth="2" strokeDasharray="3 3" />
          <rect x="130" y="112" width="60" height="18" rx="8" fill="#15803D" stroke="#14532D" strokeWidth="2" />
          <path d="M140 121 L180 121" stroke="#166534" strokeWidth="2" strokeDasharray="3 3" />
          {/* Scallion oil gloss & peanut sprinkles */}
          <ellipse cx="85" cy="94" rx="20" ry="4" fill="#84CC16" opacity="0.3" />
          <ellipse cx="155" cy="94" rx="20" ry="4" fill="#84CC16" opacity="0.3" />
          <ellipse cx="90" cy="121" rx="20" ry="4" fill="#84CC16" opacity="0.3" />
          <ellipse cx="160" cy="121" rx="20" ry="4" fill="#84CC16" opacity="0.3" />
          <circle cx="80" cy="92" r="2" fill="#FDE68A" />
          <circle cx="95" cy="95" r="2.5" fill="#FDE68A" />
          <circle cx="150" cy="93" r="2" fill="#FDE68A" />
          <circle cx="165" cy="96" r="2" fill="#FDE68A" />
        </svg>
      );

    case 'ga-nau-nam':
      return (
        <svg viewBox="0 0 240 180" width={size} height={size} className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="120" cy="115" rx="90" ry="46" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="4" />
          <ellipse cx="120" cy="110" rx="76" ry="36" fill="#F59E0B" opacity="0.3" />
          {/* Chicken meat chunks */}
          <path d="M75 105 Q85 88 105 95 Q100 115 80 118 Z" fill="#FED7AA" stroke="#EA580C" strokeWidth="2" />
          <path d="M135 108 Q145 92 165 98 Q160 118 140 122 Z" fill="#FED7AA" stroke="#EA580C" strokeWidth="2" />
          {/* Shiitake Mushrooms */}
          <ellipse cx="115" cy="100" rx="18" ry="14" fill="#451A03" stroke="#270F03" strokeWidth="2" />
          <path d="M105 100 L125 100" stroke="#FFF" strokeWidth="1.5" />
          <path d="M115 92 L115 108" stroke="#FFF" strokeWidth="1.5" />
          <ellipse cx="80" cy="120" rx="15" ry="11" fill="#451A03" stroke="#270F03" strokeWidth="2" />
          <path d="M72 120 L88 120" stroke="#FFF" strokeWidth="1" />
          {/* Lotus seeds & carrots */}
          <circle cx="110" cy="118" r="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
          <circle cx="125" cy="120" r="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
          <circle cx="150" cy="118" r="7" fill="#F97316" stroke="#C2410C" strokeWidth="1.5" />
        </svg>
      );

    case 'canh-cua-mong-toi':
      return (
        <svg viewBox="0 0 240 180" width={size} height={size} className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="120" cy="115" rx="90" ry="46" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="4" />
          <ellipse cx="120" cy="112" rx="76" ry="36" fill="#86EFAC" opacity="0.35" />
          {/* Big Crab Cake / Rieu Cua chunk in middle */}
          <path d="M90 100 Q120 85 150 102 Q135 120 100 116 Z" fill="#D97706" stroke="#92400E" strokeWidth="2.5" />
          <path d="M95 104 Q115 92 140 103" stroke="#FDE68A" strokeWidth="2" />
          <circle cx="108" cy="102" r="2" fill="#B45309" />
          <circle cx="125" cy="98" r="2.5" fill="#B45309" />
          <circle cx="138" cy="108" r="2" fill="#B45309" />
          {/* Malabar Spinach Leaves (heart shaped) */}
          <path d="M70 115 Q65 100 78 105 Q85 118 70 115 Z" fill="#16A34A" stroke="#14532D" strokeWidth="1.5" />
          <path d="M155 110 Q168 98 165 115 Q152 122 155 110 Z" fill="#16A34A" stroke="#14532D" strokeWidth="1.5" />
          <path d="M115 125 Q125 118 132 128 Q120 135 115 125 Z" fill="#15803D" stroke="#14532D" strokeWidth="1.5" />
        </svg>
      );

    default:
      // Generic Vietnamese Culinary Dish Art
      return (
        <svg viewBox="0 0 240 180" width={size} height={size} className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="120" cy="112" rx="90" ry="48" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="4" />
          <ellipse cx="120" cy="108" rx="76" ry="36" fill="#F59E0B" opacity="0.75" />
          <circle cx="100" cy="105" r="12" fill="#E11D48" />
          <circle cx="135" cy="100" r="14" fill="#16A34A" />
          <circle cx="118" cy="115" r="10" fill="#FBBF24" />
          <path d="M110 65 Q115 50 110 40" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
          <path d="M128 60 Q133 46 128 36" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
        </svg>
      );
  }
};
