import React from 'react';

import Utils from 'utils';
import { Row, Col, Card, Image, Button } from 'antd';
import { useDisclosure } from 'utils/hooks/useDisclosure';
import { MailOutlined, PhoneOutlined, IdcardOutlined } from '@ant-design/icons';

import ModalForm from './ModalForm';

const ProfileInfo = ({ profile, refetch, isFetching }) => {
  const { open, onOpen, onClose } = useDisclosure();

  return (
    <Card loading={isFetching}>
      <Row justify="center">
        <Col sm={24} md={23}>
          <div className="d-md-flex">
            <div>
              <Image
                src={
                  profile?.profile?.image_path_full ||
                  '/img/avatars/profile.jpeg'
                }
                width={120}
                height={120}
                className="rounded"
                style={{ objectFit: 'contain' }}
              />
            </div>
            <div className="ml-md-4 w-100">
              <div className="d-flex flex-wrap align-items-center justify-content-between">
                <h2>{Utils.textCapitalize(profile?.name)}</h2>
                <Button type="primary" onClick={onOpen} ghost>
                  Edit Profile
                </Button>
              </div>
              <Row gutter={16} align="bottom">
                <Col xl={12} lg={12} sm={12} span={24}>
                  <div className="d-flex">
                    <MailOutlined className="text-primary font-size-md mr-2" />
                    <span>Email</span>
                  </div>
                  <p>{profile?.email || '-'}</p>
                </Col>
                <Col xl={12} lg={12} sm={12} span={24}>
                  <div className="d-flex">
                    <PhoneOutlined className="text-primary font-size-md mr-2" />
                    <span>Phone</span>
                  </div>
                  <p>{profile?.mobile_number || '-'}</p>
                </Col>

                <Col xl={12} lg={12} sm={12} span={24}>
                  <div className="d-flex">
                    <IdcardOutlined className="text-primary font-size-md mr-2" />
                    <span>Cabang</span>
                  </div>
                  <p className="font-si">
                    {profile?.branches?.length > 0
                      ? profile?.branches?.map((item) => item.name)
                      : '-'}
                  </p>
                </Col>
              </Row>
            </div>
            <ModalForm
              open={open}
              onClose={onClose}
              profile={profile}
              refetch={refetch}
            />
          </div>
        </Col>
      </Row>
    </Card>
  );
};
export default ProfileInfo;
