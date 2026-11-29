import React from 'react';
import { useNavigate } from 'react-router';
import Layout from '../components/Layout';
import SectionHeader from '../components/SectionHeader';
import CreateOptionCard from '../components/CreateOptionCard';
import {
  CreateQuizIcon,
  CreateAiIcon,
  CreatePracticeIcon,
} from '../components/icons/create';

const CREATE_OPTIONS = [
  {
    title: 'Create Quiz',
    description: 'Build your quiz manually with full control over every question.',
    icon: CreateQuizIcon,
    buttonLabel: 'Start Creating',
    getPath: () => '/workspace?type=Quiz',
  },
  {
    title: 'Generate with AI',
    description: 'Enter a topic and let AI generate smart questions in seconds.',
    icon: CreateAiIcon,
    buttonLabel: 'Generate Quiz',
    getPath: () => '/workspace?type=AI',
  },
  {
    title: 'Practice',
    description: 'Sharpen your skills with adaptive practice sessions.',
    icon: CreatePracticeIcon,
    buttonLabel: 'Start Practice',
    getPath: () => '/practice',
  },
];

const Create = () => {
  const navigate = useNavigate();

  return (
    <Layout curr="create" flexCenter={false} ptClass="pt-20">
      <div className="w-full max-w-6xl mx-auto px-5 pb-12">
        <SectionHeader
          title="Select Your Preference"
          description="Choose how you'd like to get started — build manually, generate with AI, or jump into practice."
          className="mt-5 md:mt-8"
        />

        <div className="mt-10 md:mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 justify-items-center">
          {CREATE_OPTIONS.map((option, index) => (
            <CreateOptionCard
              key={option.title}
              title={option.title}
              description={option.description}
              icon={option.icon}
              buttonLabel={option.buttonLabel}
              onClick={() => navigate(option.getPath())}
              className={index === 2 ? 'md:col-span-2 md:max-w-sm lg:col-span-1' : ''}
            />
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default Create;
