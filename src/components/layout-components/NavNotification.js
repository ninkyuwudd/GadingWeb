import React from 'react';
import { Link } from 'react-router-dom';

// import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { useGetInboxCount } from 'services/api/inbox';
// import Flex from 'components/shared-components/Flex';
import {
  // List,
  Badge,
  //  Avatar,
  Popover,
} from 'antd';
// import notificationData from 'assets/data/notification.data.json';
import {
  // MailOutlined,
  BellOutlined,
  // WarningOutlined,
  // CheckCircleOutlined,
} from '@ant-design/icons';

import NavItem from './NavItem';

// const getIcon = (icon) => {
//   switch (icon) {
//     case 'mail':
//       return <MailOutlined />;
//     case 'alert':
//       return <WarningOutlined />;
//     case 'check':
//       return <CheckCircleOutlined />;
//     default:
//       return <MailOutlined />;
//   }
// };

// const getNotificationBody = (list) => {
//   return list.length > 0 ? (
//     <List
//       renderItem={(item) => (
//         <List.Item className="list-clickable">
//           <Flex alignItems="center">
//             <div className="pr-3">
//               {item.img ? (
//                 <Avatar src={`/img/avatars/${item.img}`} />
//               ) : (
//                 <Avatar
//                   icon={getIcon(item.icon)}
//                   className={`ant-avatar-${item.type}`}
//                 />
//               )}
//             </div>
//             <div className="mr-3">
//               <span className="font-weight-bold text-dark">{item.name} </span>
//               <span className="text-gray-light">{item.desc}</span>
//             </div>
//             <small className="ml-auto">{item.time}</small>
//           </Flex>
//         </List.Item>
//       )}
//       size="small"
//       dataSource={list}
//       itemLayout="horizontal"
//     />
//   ) : (
//     <div className="empty-notification">
//       <img
//         alt="empty"
//         src="https://gw.alipayobjects.com/zos/rmsportal/sAuJeJzSKbUmHfBQRzmZ.svg"
//       />
//       <p className="mt-3">You have viewed all notifications</p>
//     </div>
//   );
// };

export const NavNotification = ({ mode }) => {
  // const [data, setData] = useState(notificationData);

  // const notificationList = (
  //   <div style={{ maxWidth: 300 }}>
  //     <div className="border-bottom d-flex justify-content-between align-items-center px-3 py-2">
  //       <h4 className="mb-0">Notification</h4>
  //       <Button
  //         type="text"
  //         size="small"
  //         className="text-primary"
  //         onClick={() => setData([])}
  //       >
  //         Clear{' '}
  //       </Button>
  //     </div>
  //     <div className="nav-notification-body">{getNotificationBody(data)}</div>
  //     {data.length > 0 ? (
  //       <div className="px-3 py-2 border-top text-center">
  //         <Link to={`${APP_PREFIX_PATH}/notification`}>View all</Link>
  //       </div>
  //     ) : null}
  //   </div>
  // );

  const { data } = useGetInboxCount();
  const count = data?.data_body?.inbox_unread;

  return (
    <Popover
      title={null}
      trigger="click"
      placement="bottomRight"
      // content={notificationList}
      overlayInnerStyle={{ padding: 0 }}
      overlayClassName="nav-notification"
    >
      <NavItem mode={mode}>
        <Badge count={count}>
          <Link to={`${APP_PREFIX_PATH}/notification`}>
            <BellOutlined type="bell" className="nav-icon mx-auto" />
          </Link>
        </Badge>
      </NavItem>
    </Popover>
  );
};

export default NavNotification;
