import SpotlightCard from "./ui/SpotlightCard";

const TechStackIcon = ({ TechStackIcon: IconSrc, Language }) => {
  return (
    <SpotlightCard className="group bg-slate-800/50 hover:bg-slate-700/40 transition-all duration-300 hover:scale-105 cursor-pointer shadow-lg hover:shadow-xl">
      <div className="p-6 flex flex-col items-center justify-center gap-3">
        <div className="relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full opacity-0 group-hover:opacity-50 blur transition duration-300"></div>
          <img
            src={IconSrc}
            alt={`${Language} icon`}
            loading="lazy"
            decoding="async"
            className="relative h-16 w-16 md:h-20 md:w-20 transform transition-transform duration-300"
          />
        </div>
        <span className="text-slate-300 font-semibold text-sm md:text-base tracking-wide group-hover:text-white transition-colors duration-300">
          {Language}
        </span>
      </div>
    </SpotlightCard>
  );
};

export default TechStackIcon;
