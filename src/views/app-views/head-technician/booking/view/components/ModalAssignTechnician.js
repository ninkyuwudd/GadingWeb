import React, { useState, useEffect } from 'react';

import _ from 'lodash';
import { Col, Row, Select, Skeleton } from 'antd';
import { Form, Modal, Button, message } from 'antd';
import { FORM_RULES } from 'constants/FormRulesConstant';
import { useDisclosure } from 'utils/hooks/useDisclosure';
import { useAssignTechnician } from 'services/api/booking';
import { useSearchUser, useGetUserDetail } from 'services/api/user';

const ModalAssignTechnician = ({
  branchId,
  onSuccess,
  serviceId,
  buttonLabel = 'Assign Technician',
}) => {
  const { open, onOpen, onClose } = useDisclosure();
  const [technicianSearchValue, setTechnicianSearchValue] = useState('');

  const [form] = Form.useForm();
  const user_technician_id = Form.useWatch('user_technician_id', form);

  const { isFetching: isFetchingSearch, data: searchTechnicianResponse } =
    useSearchUser({
      params: {
        type: 'TECH',
        branch_id: branchId || undefined,
        keyword: technicianSearchValue || undefined,
      },
    });

  const { data: userDetailResponse, isFetching: isFetchingUserDetail } =
    useGetUserDetail({
      user_id: user_technician_id,
    });
  const userDetail = userDetailResponse?.data_body?.user ?? {};

  const technicianOptions = _.map(
    searchTechnicianResponse?.data_body?.users,
    (item) => ({
      label: item.name,
      value: item.technician?.user_id,
    })
  );

  const { mutate, isPending } = useAssignTechnician({
    onSuccess: () => {
      message.success('Assign technician berhasil!');
      onSuccess();
      onClose();
    },
  });

  const onFinish = (values) => {
    mutate({
      service_id: serviceId,
      body: { user_technician_id: values.user_technician_id },
    });
  };

  useEffect(() => {
    if (open) {
      form.resetFields();
    }
  }, [form, open]);

  return (
    <div>
      <Button type="primary" onClick={onOpen}>
        {buttonLabel}
      </Button>
      <Modal
        footer={[
          <Button key="back" onClick={onClose}>
            {'Kembali'}
          </Button>,
          <Button
            key="save"
            type="primary"
            htmlType="submit"
            loading={isPending}
            form="formAssignTechnician"
          >
            {'Simpan'}
          </Button>,
        ]}
        open={open}
        onCancel={onClose}
        title={<h4 className="text-primary">{'Assign Technician'}</h4>}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          id="formAssignTechnician"
        >
          <Form.Item
            label={'Pilih Teknisi'}
            name="user_technician_id"
            rules={FORM_RULES.REQUIRED}
          >
            <Select
              filterOption={false}
              placeholder={'Pilih'}
              loading={isFetchingSearch}
              options={technicianOptions}
              onSearch={setTechnicianSearchValue}
              allowClear
              showSearch
            />
          </Form.Item>
          {isFetchingUserDetail && <Skeleton />}
          <Row gutter={16} hidden={isFetchingUserDetail}>
            <Col md={12} span={24}>
              <Form.Item label={'No. Telepon'}>
                {userDetail.mobile_number || '-'}
              </Form.Item>
            </Col>
            <Col md={12} span={24}>
              <Form.Item label={'Branch'}>
                {userDetail.branches?.length ? (
                  <div>
                    {userDetail.branches.map((branch, index) => (
                      <div key={index}>{branch.name}</div>
                    ))}
                  </div>
                ) : (
                  '-'
                )}
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
};

export default ModalAssignTechnician;
