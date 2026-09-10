const LoadingOverlay = ({ message = "Loading..." }) => {

    return (
        <div className="loading-overlay">
            <div className="loading-card">

                <div className="spinner-border spinner-workhub">
                    <span className="visually-hidden">
                        Loading
                    </span>
                </div>

                <div className="loading-text">
                    {message}
                </div>

            </div>
        </div>
    );
};

export default LoadingOverlay;