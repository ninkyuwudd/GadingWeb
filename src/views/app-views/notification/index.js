import React from 'react';

import i18n from 'lang';
import dayjs from 'dayjs';
import { Spin } from 'antd';
import { Card, List, Avatar, Button } from 'antd';
import { MailOutlined, ContainerOutlined } from '@ant-design/icons';
import LayoutContainer from 'components/shared-components/LayoutContainer';
import {
  useGetInbox,
  useGetInboxCount,
  useReadAllMessage,
  useReadSingleMessage,
} from 'services/api/inbox';

const Notification = () => {
  const { t } = i18n;

  const { data: dataCount, refetch: refetchCount } = useGetInboxCount();
  const count = dataCount?.data_body?.inbox_unread;

  const { data, refetch, isLoading } = useGetInbox({
    params: {
      page: 1,
      size: 999999999,
    },
  });
  const { mutate: readSingleMessage, isPending: isLoadingReadSingleMessage } =
    useReadSingleMessage({
      onSuccess: () => {
        refetch();
        refetchCount();
      },
    });

  const { mutate: readAllMessage, isPending: isLoadingReadAllMessage } =
    useReadAllMessage({
      onSuccess: () => {
        refetch();
        refetchCount();
      },
    });

  const rows = data?.data_body?.inbox_paginated?.data || [];

  return (
    <LayoutContainer breadcrumbs={[t('pages.notification')]}>
      <Spin spinning={isLoadingReadSingleMessage}>
        <Card loading={isLoading}>
          {!!count && (
            <div className="mb-2" style={{ textAlignLast: 'end' }}>
              <Button
                type="primary"
                onClick={() => readAllMessage()}
                loading={isLoadingReadAllMessage}
              >
                Tandai Semua
              </Button>
            </div>
          )}
          <div>
            <List
              renderItem={(item) => (
                <List.Item
                  onClick={() =>
                    !item.is_read && readSingleMessage({ messageId: item.id })
                  }
                  key={item.email}
                  style={{ cursor: !item.is_read && 'pointer' }}
                >
                  <div className="d-flex">
                    <div className="mr-3">
                      {item.is_read ? (
                        <Avatar icon={<ContainerOutlined />} />
                      ) : (
                        <Avatar
                          icon={<MailOutlined />}
                          style={{ background: '#1299da' }}
                        />
                      )}
                    </div>
                    <div>
                      <div className="text-muted">
                        {dayjs(item.created_at).format('DD-MM-YYYY HH:mm:ss')}
                      </div>
                      <div>{item.body}</div>
                    </div>
                  </div>
                </List.Item>
              )}
              dataSource={rows}
            />
          </div>
        </Card>
      </Spin>
    </LayoutContainer>
  );
};

export default Notification;
