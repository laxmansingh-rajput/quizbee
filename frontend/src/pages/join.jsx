import React from 'react';
import Layout from '../components/Layout';
import JoinCard from '../components/JoinCard';

const Join = () => {
  return (
    <Layout curr="join" flexCenter={true} ptClass="pt-12">
      <div className="w-full px-4 md:px-6">
        <JoinCard />
      </div>
    </Layout>
  );
};

export default Join;
