function requireAuth(req, res, next) {
    if (!req.session.utilisateur) {
        return res.status(401).json({
            success: false,
            message: "Authentification requise",
            data: null
        });
    }

    next();
}

function requireRole(...roles) {
    return function (req, res, next) {
        if (!req.session.utilisateur) {
            return res.status(401).json({
                success: false,
                message: "Authentification requise",
                data: null
            });
        }

        if (!roles.includes(req.session.utilisateur.role)) {
            return res.status(403).json({
                success: false,
                message: "Accès interdit",
                data: null
            });
        }

        next();
    };
}

module.exports = { requireAuth, requireRole };