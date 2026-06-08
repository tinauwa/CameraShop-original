import { Link } from 'react-router-dom';
import { IconCamera, IconCart, IconShield, IconIndoor, IconOutdoor, IconMobile } from '../components/icons';

const Home = () => {
    const features = [
        { icon: IconIndoor, title: 'Indoor Protection', desc: 'Stay connected to your home from anywhere with high-definition indoor monitoring.', color: 'bg-emerald-100 text-emerald-600' },
        { icon: IconOutdoor, title: 'Outdoor Security', desc: 'Weatherproof cameras designed to guard your perimeter in any condition.', color: 'bg-sky-100 text-sky-600' },
        { icon: IconMobile, title: 'Smart Alerts', desc: 'Instant notifications to your mobile device whenever motion is detected.', color: 'bg-violet-100 text-violet-600' },
    ];

    return (
        <div className="space-y-8 -m-4 lg:-m-8">
            <div className="relative overflow-hidden bg-gradient-to-br from-emerald-600 via-emerald-500 to-emerald-700 px-6 py-20 lg:py-28">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
                    <div className="absolute bottom-10 right-10 w-96 h-96 bg-emerald-300 rounded-full blur-3xl" />
                </div>
                <div className="relative max-w-4xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm text-white text-sm font-medium px-4 py-1.5 rounded-full mb-6">
                        <IconShield className="w-4 h-4" />
                        Trusted Security Solutions
                    </div>
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight">
                        Protect Your World with Bonfils Camera
                    </h1>
                    <p className="mt-6 text-lg sm:text-xl text-emerald-100 max-w-2xl mx-auto leading-relaxed">
                        Premium security solutions for your home and business.
                        Reliable technology, simple setup, and 24/7 peace of mind.
                    </p>
                    <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
                        <Link to="/catalog" className="btn bg-white text-emerald-700 hover:bg-emerald-50 text-lg px-8 py-3 shadow-lg">
                            <IconCamera className="w-5 h-5 mr-2" />
                            Browse Cameras
                        </Link>
                        <Link to="/cart" className="btn border-2 border-white/30 text-white hover:bg-white/10 text-lg px-8 py-3">
                            <IconCart className="w-5 h-5 mr-2" />
                            View Cart
                        </Link>
                    </div>
                </div>
            </div>

            <div className="px-4 lg:px-0 max-w-6xl mx-auto pb-8">
                <div className="text-center mb-10">
                    <h2 className="text-2xl font-bold text-slate-900">Why Choose Bonfils?</h2>
                    <p className="text-slate-500 mt-2">Professional-grade security made accessible</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {features.map(({ icon: FeatureIcon, title, desc, color }) => (
                        <div key={title} className="card p-8 text-center hover:shadow-md hover:border-emerald-200 transition-all group">
                            <div className={`w-14 h-14 rounded-xl ${color} flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                                <FeatureIcon className="w-7 h-7" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900">{title}</h3>
                            <p className="mt-2 text-slate-500 text-sm leading-relaxed">{desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Home;
