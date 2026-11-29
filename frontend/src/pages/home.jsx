import React from 'react';
import { useNavigate } from 'react-router';
import { useAppearance } from '../context/AppearanceContext';
import Layout from '../components/Layout';
import FeatureCard from '../components/FeatureCard';
import {
  FeatureCreateHostIcon,
  FeatureAiIcon,
  FeaturePracticeIcon,
  FeatureResultsIcon,
} from '../components/icons/features';

const FEATURES = [
  {
    title: 'Create And Host',
    description: 'Add your own questions and host live quizzes with full control.',
    icon: FeatureCreateHostIcon,
  },
  {
    title: 'Generate with AI',
    description: 'Enter a topic or text — let AI create a quiz for you in seconds.',
    icon: FeatureAiIcon,
  },
  {
    title: 'Practice with AI',
    description: 'Get smart, personalized quizzes based on your performance.',
    icon: FeaturePracticeIcon,
  },
  {
    title: 'Results',
    description: 'Track scores instantly and see where you rank among others.',
    icon: FeatureResultsIcon,
  },
];

const Home = () => {
  const { show } = useAppearance();
  const navigate = useNavigate();

  return (
    <Layout curr="home" flexCenter={false} ptClass="pt-20">
      <div
        className={
          'flex flex-col gap-3 mb-10 text-foreground max-[900px]:w-full p-5 mx-auto ' +
          (show !== 'show' ? 'w-4/5' : '')
        }
      >
        <div className="flex flex-col gap-5 w-full">
          <div className="text-3xl font-bold w-full text-start text-foreground">
            Create & Practice Quizzes — Your Way
          </div>
          <div className="text-start text-muted-foreground">
            Build quizzes your way — manually for full control or let our AI generate smart
            questions in seconds. Practice adaptively with personalized quizzes made just for you.
          </div>
          <div className="w-full flex justify-center">
            <div className="border border-border h-80 max-[700px]:h-50 w-1/2 max-[700px]:w-full rounded-md p-5 flex items-center justify-center bg-card text-muted-foreground shadow-soft">
              Video to be displayed
            </div>
          </div>
          <div className="flex items-center justify-center flex-wrap gap-4 mt-2">
            <button
              type="button"
              className="bg-primary hover:bg-primary/90 text-primary-foreground hover:scale-95 transition-all ease-in duration-150 px-6 py-1.5 font-semibold rounded-lg cursor-pointer"
              onClick={() => navigate('/create')}
            >
              Host
            </button>
            <button
              type="button"
              className="bg-primary hover:bg-primary/90 text-primary-foreground hover:scale-95 transition-all ease-in duration-150 px-6 py-1.5 font-semibold rounded-lg cursor-pointer"
              onClick={() => navigate('/practice')}
            >
              Practice
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-6">
          <div className="text-2xl text-start font-semibold text-foreground">Features</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 justify-items-center">
            {FEATURES.map((feature) => (
              <FeatureCard
                key={feature.title}
                title={feature.title}
                description={feature.description}
                icon={feature.icon}
              />
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Home;
