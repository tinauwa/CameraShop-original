import {
    HiHome,
    HiCamera,
    HiShoppingCart,
    HiUser,
    HiSquares2X2,
    HiClipboardDocumentList,
    HiUsers,
    HiTag,
    HiCog6Tooth,
    HiChartBar,
    HiArrowRightOnRectangle,
    HiBars3,
    HiShieldCheck,
    HiBuildingStorefront,
    HiExclamationTriangle,
    HiCheck,
    HiPhone,
    HiMapPin,
    HiArrowPath,
    HiXMark,
    HiChevronRight,
    HiDevicePhoneMobile,
    HiHomeModern,
    HiGlobeAmericas,
    HiPhoto,
    HiClock,
    HiChatBubbleLeftRight,
} from 'react-icons/hi2';

const withClass = (Icon, defaultClass = 'w-5 h-5') => ({ className = defaultClass, ...props }) => (
    <Icon className={className} {...props} />
);

export const IconHome = withClass(HiHome);
export const IconCamera = withClass(HiCamera);
export const IconCart = withClass(HiShoppingCart);
export const IconUser = withClass(HiUser);
export const IconDashboard = withClass(HiSquares2X2);
export const IconOrders = withClass(HiClipboardDocumentList);
export const IconUsers = withClass(HiUsers);
export const IconCategory = withClass(HiTag);
export const IconSettings = withClass(HiCog6Tooth);
export const IconChart = withClass(HiChartBar);
export const IconLogout = withClass(HiArrowRightOnRectangle);
export const IconMenu = withClass(HiBars3);
export const IconShield = withClass(HiShieldCheck);
export const IconStore = withClass(HiBuildingStorefront);
export const IconAlert = withClass(HiExclamationTriangle);
export const IconCheck = withClass(HiCheck);
export const IconPhone = withClass(HiPhone);
export const IconLocation = withClass(HiMapPin);
export const IconRefresh = withClass(HiArrowPath);
export const IconClose = withClass(HiXMark);
export const IconChevronRight = withClass(HiChevronRight);
export const IconMobile = withClass(HiDevicePhoneMobile);
export const IconIndoor = withClass(HiHomeModern);
export const IconOutdoor = withClass(HiGlobeAmericas);
export const IconImage = withClass(HiPhoto);
export const IconClock = withClass(HiClock);
export const IconWhatsApp = withClass(HiChatBubbleLeftRight);
