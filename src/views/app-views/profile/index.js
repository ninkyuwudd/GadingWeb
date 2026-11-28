import React from 'react';

import { Card } from 'antd';
import { useGetMyProfile } from 'services/api/account';
import PageHeaderAlt from 'components/layout-components/PageHeaderAlt';

import ProfileInfo from './components/ProfileInfo';
import ResetPasswordForm from './components/ResetPasswordForm';

const Profile = () => {
  const { data, refetch, isFetching } = useGetMyProfile();

  const profile = data?.data_body?.user ?? {};
  return (
    <>
      <PageHeaderAlt
        cssClass="bg-primary"
        background="/img/others/background.png"
        overlap
      >
        <div className="container text-center">
          <div className="py-5 my-md-5"></div>
        </div>
      </PageHeaderAlt>
      <div className="container my-4">
        <ProfileInfo
          profile={profile}
          refetch={refetch}
          isFetching={isFetching}
        />
        <Card>
          <ResetPasswordForm />
        </Card>
      </div>
    </>
  );
};
export default Profile;
